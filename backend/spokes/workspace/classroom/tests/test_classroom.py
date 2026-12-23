from copy import deepcopy

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from backend.shared.auth.login.adapter.inbound.api.v1.router import login_router as auth
from backend.shared.auth.login.use_cases.dtos.login_dto import LoginUser
from backend.spokes.workspace.classroom.adapter.inbound import router
from backend.spokes.workspace.classroom.adapter.outbound.store import ClassroomStore
from backend.spokes.workspace.classroom.use_cases import access, room


class Memory:
    def __init__(self):
        self.state = {}
        self.users = [
            dict(id=str(i), name=str(i), email=email, team=team, role="개발", status=None,
                 avatar_id=None, last_login_at=None, password_hash=None, configured=False)
            for i, (team, email) in enumerate([
                ("0팀", access.GOOGLE_ADMIN_EMAIL), ("1팀", "a@example.org"), ("2팀", "b@example.org")
            ])
        ]

    def read(self, scope, email=None):
        users = [u for u in self.users if not email or u["email"] == email]
        revision, body = self.state.get(scope, (0, {}))
        return deepcopy(dict(users=users, revision=revision, body=body))

    def write(self, scope, snap, **changes):
        if self.state.get(scope, (0,))[0] != snap["revision"]:
            return False
        self.state[scope] = snap["revision"] + 1, deepcopy(snap["body"])
        if changes.get("p_hash"):
            self.users[int(changes["p_user"])].update(configured=True, password_hash=changes["p_hash"])
        return True


def test_invitation_login_and_permissions(monkeypatch):
    store = Memory()
    app = FastAPI()
    app.include_router(auth.router)
    app.include_router(router.router)
    app.dependency_overrides[ClassroomStore] = lambda: store
    monkeypatch.setattr(auth, "ClassroomStore", lambda: store)
    monkeypatch.setattr(auth.login_service, "get_user", lambda _: LoginUser(role="admin", email=access.GOOGLE_ADMIN_EMAIL))
    outbox = {}
    monkeypatch.setattr(router, "send_invitation", lambda email, code, token: outbox.update({email: (code, token)}))
    admin, student = TestClient(app), TestClient(app)
    admin.cookies.set(auth.ACCESS_TOKEN_COOKIE, "fixture")
    data = {"target": "all", "shared": True}
    assert student.post("/classroom/invitations", json=data).status_code == 401
    assert admin.post("/classroom/invitations", json=data).json()["sent"] == 2
    assert admin.post("/classroom/invitations", json=data).json()["skipped"] == 2
    (code, token), (other, wrong) = outbox.values()
    assert code == other and len(code) == 6 and token != wrong
    form = dict(email="a@example.org", password=code, verification=wrong, new_password="private-password")
    assert student.post("/auth/student", json=form).status_code == 401
    form["verification"] = token
    assert student.post("/auth/student", json=form).json() == {"role": "student"}
    assert store.users[1]["password_hash"].startswith("$argon2id$")
    assert student.post("/auth/student", json=form).status_code == 401
    assert student.get("/auth/me").status_code == 403
    assert student.post("/classroom/invitations", json=data).status_code == 403
    result = student.post("/classroom/room", json={"kind": "heartbeat", "tab": "a"})
    assert result.status_code == 200
    assert "password" not in result.text and "b@example.org" not in result.text
    password = dict(password=form["new_password"], new_password="another-password")
    assert student.post("/classroom/password", json=password).status_code == 200
    assert student.post("/auth/logout").status_code == 200
    assert student.get("/auth/session").status_code == 401
    assert student.post("/auth/student", json=dict(email=form["email"], password=password["new_password"])).status_code == 200
    store.users[1]["status"] = "inactive"
    assert student.get("/auth/session").status_code == 401


def test_expiry_and_rate_limit(monkeypatch):
    store = Memory()
    email = "a@example.org"
    tokens = []
    access.invite(store, email, "123456", lambda *args: tokens.append(args[2]))
    now = access.time.time()
    monkeypatch.setattr(access.time, "time", lambda: now + 1801)
    for expected in [401] * 5 + [429]:
        with pytest.raises(HTTPException) as exc:
            access.login(store, email, "123456", tokens[0], "new-password")
        assert exc.value.status_code == expected


def test_meeting_team_isolation_and_presence(monkeypatch):
    store = Memory()

    def act(i, kind="heartbeat", tab="a", **kw):
        actor = LoginUser(email=store.users[i]["email"], role="student" if i else "admin")
        return room.interact(store, actor, router.Action(kind=kind, tab=tab, **kw))

    act(1, "chat", target="team:1", text="private")
    act(1, "profile", agent="personal")
    assert not act(2)["chats"] and "personal" not in str(act(2))
    for kind in ["move", "chat", "invite", "notice", "end", "join"]:
        with pytest.raises(HTTPException) as exc:
            act(1, kind, target="team:2", text="x")
        assert exc.value.status_code == 403
    act(0, "invite", target="team:1", link="https://meet.google.com/abc-defg-hij")
    assert act(2)["meeting"] is None
    assert act(1, "join")["roster"][1]["status"] == "meeting"
    assert act(0, "end")["roster"][1]["place"] == "team:1"
    assert len(act(1, tab="b", away=True)["roster"]) == 3
    act(1, "leave")
    assert act(0)["roster"][1]["status"] == "away"
    now = room.time.time()
    monkeypatch.setattr(room.time, "time", lambda: now + 41)
    assert act(0)["roster"][1]["status"] == "offline"
    act(0, "leave")
    assert act(1)["roster"][0]["status"] == "away"


def test_password_validation_never_echoes_secrets():
    from backend.main import app

    app.dependency_overrides[ClassroomStore] = Memory
    try:
        result = TestClient(app).post("/auth/student", json={"password": "sensitive" * 20})
        assert result.status_code == 422
        assert "sensitive" not in result.text
    finally:
        app.dependency_overrides.pop(ClassroomStore)


def test_imported_roster_only_admits_assigned_students():
    users = Memory().users
    for team, status in [("0팀", None), ("5팀", None), (None, None), ("1팀", "inactive"),
                         ("1팀", ""), ("1팀", "blocked"), ("1팀", "unknown")]:
        assert not access.student(dict(users[1], team=team, status=status))
    assert access.student(dict(users[1], team=1, status="active"))
    assert not access.student(dict(users[0], team="1팀"))
    assert len(room.target_students(users, "team:1")) == 1


def test_publishable_key_cannot_be_used_for_classroom(monkeypatch):
    monkeypatch.setenv("SUPABASE_URL", "https://example.invalid")
    monkeypatch.setenv("SUPABASE_SECRET_KEY", "sb_publishable_fixture")
    with pytest.raises(HTTPException) as error:
        ClassroomStore()
    assert error.value.status_code == 503
