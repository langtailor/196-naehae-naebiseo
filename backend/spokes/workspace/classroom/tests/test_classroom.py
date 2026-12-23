from contextlib import nullcontext
from copy import deepcopy

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from backend.shared.auth.login.adapter.inbound.api.v1.router import login_router as auth
from backend.shared.auth.login.use_cases.dtos.login_dto import LoginUser
from backend.spokes.admin.mail.adapter.inbound.api.v1.router import admin_router
from backend.spokes.admin.mail.use_cases.services import admin_service
from backend.spokes.workspace.classroom.adapter.inbound import router
from backend.shared.mail import gmail_sender
from backend.spokes.workspace.classroom.adapter.outbound import mail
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
        # 실제 classroom_read처럼 이메일로 조회할 때만 해시를 돌려준다.
        users = [dict(u, password_hash=u["password_hash"] if email else None)
                 for u in self.users if not email or u["email"] == email]
        revision, body = self.state.get(scope, (0, {}))
        return deepcopy(dict(users=users, revision=revision, body=body))

    def write(self, scope, snap, **changes):
        if self.state.get(scope, (0,))[0] != snap["revision"]:
            return False
        self.state[scope] = snap["revision"] + 1, deepcopy(snap["body"])
        if changes.get("p_hash"):
            self.users[int(changes["p_user"])].update(configured=True, password_hash=changes["p_hash"])
        return True


class Outbox:
    def __init__(self):
        self.tokens = {}

    def __call__(self, email, name, token):
        self.tokens[email] = token


def classroom_app(monkeypatch, store, outbox):
    app = FastAPI()
    app.include_router(auth.router)
    app.include_router(router.router)
    app.include_router(admin_router.router)
    app.dependency_overrides[ClassroomStore] = lambda: store
    monkeypatch.setattr(auth, "ClassroomStore", lambda: store)
    monkeypatch.setattr(auth, "send_invitation", outbox)
    monkeypatch.setattr(admin_service, "ClassroomStore", lambda: store)
    monkeypatch.setattr(admin_service, "gmail_session", lambda: nullcontext(None))
    monkeypatch.setattr(admin_service, "invitation_sender", lambda send: outbox)
    monkeypatch.setattr(auth.login_service, "get_user", lambda _: LoginUser(role="admin", email=access.GOOGLE_ADMIN_EMAIL))
    return app


def test_invite_set_password_login_and_sessions(monkeypatch):
    store, outbox = Memory(), Outbox()
    app = classroom_app(monkeypatch, store, outbox)
    admin, first, second = TestClient(app), TestClient(app), TestClient(app)
    admin.cookies.set(auth.ACCESS_TOKEN_COOKIE, "fixture")
    everyone = {"all_uninvited": True}
    assert first.post("/admin/users/invitations", json=everyone).status_code == 401
    assert admin.post("/admin/users/invitations", json={}).status_code == 422
    assert admin.post("/admin/users/invitations", json=everyone).json() == {"sent": 2, "skipped": 0, "failed": 0, "error": None}
    assert admin.post("/admin/users/invitations", json=everyone).json() == {"sent": 0, "skipped": 2, "failed": 0, "error": None}
    assert access.invitation_states(store) == {"1": "invited", "2": "invited"}
    assert set(outbox.tokens) == {"a@example.org", "b@example.org"}
    token = outbox.tokens["a@example.org"]
    assert token not in str(store.state)

    # 비밀번호를 정하기 전에는 로그인할 수 없다.
    assert first.post("/auth/student", json=dict(email="a@example.org", password="anything")).status_code == 401
    assert first.post("/auth/setup/account", json={"token": "x" * 40}).status_code == 400
    assert first.post("/auth/setup/account", json={"token": token}).json() == {"email": "a@example.org"}
    other = first.post("/auth/setup", json=dict(token=token, password="private-pw", password_confirm="private-px"))
    assert other.json()["detail"] == "비밀번호가 일치하지 않습니다."
    short = first.post("/auth/setup", json=dict(token=token, password="secret1", password_confirm="secret1"))
    assert short.status_code == 422
    assert first.post("/auth/setup", json=dict(token=token, password="private-pw", password_confirm="private-pw")).json() == {"ok": True}
    assert store.users[1]["password_hash"].startswith("$argon2id$")
    # 링크는 한 번만 쓸 수 있다.
    assert first.post("/auth/setup/account", json={"token": token}).status_code == 400
    assert access.invitation_states(store)["1"] == "password_set"
    assert admin.post("/admin/users/invitations", json={"user_ids": [1]}).json()["skipped"] == 1

    form = dict(email="a@example.org", password="wrong-password")
    assert first.post("/auth/student", json=form).status_code == 401
    assert first.post("/auth/student", json=dict(form, email="nobody@example.org")).status_code == 401
    form["password"] = "private-pw"
    assert first.post("/auth/student", json=form).json() == {"role": "student"}
    assert second.post("/auth/student", json=form).json() == {"role": "student"}
    assert first.get("/auth/me").status_code == 403
    assert first.post("/admin/users/invitations", json=everyone).status_code == 403
    result = first.post("/classroom/room", json={"kind": "heartbeat", "tab": "a"})
    assert result.status_code == 200
    assert "password" not in result.text and "b@example.org" not in result.text
    # 다른 브라우저에서 로그아웃해도 이 브라우저의 세션은 유지된다.
    assert second.post("/auth/logout").status_code == 200
    assert second.get("/auth/session").status_code == 401
    assert first.get("/auth/session").json() == {"role": "student"}
    store.users[1]["status"] = "inactive"
    assert first.get("/auth/session").status_code == 401


def test_expired_link_and_login_rate_limit(monkeypatch):
    store, outbox = Memory(), Outbox()
    access.invite(store, ["1"], outbox)
    now = access.time.time()
    monkeypatch.setattr(access.time, "time", lambda: now + access.INVITE_LIFETIME + 1)
    with pytest.raises(HTTPException) as exc:
        access.setup_email(store, outbox.tokens["a@example.org"])
    assert exc.value.status_code == 400
    for expected in [401] * 5 + [429]:
        with pytest.raises(HTTPException) as exc:
            access.login(store, "a@example.org", "wrong-password")
        assert exc.value.status_code == expected


def test_recovery_hides_registration_and_limits_mail(monkeypatch):
    store, outbox = Memory(), Outbox()
    client = TestClient(classroom_app(monkeypatch, store, outbox))
    unknown = client.post("/auth/student/recover", json={"email": "nobody@example.org"})
    known = client.post("/auth/student/recover", json={"email": "a@example.org"})
    assert unknown.status_code == known.status_code == 200 and unknown.json() == known.json()
    first = outbox.tokens["a@example.org"]
    assert client.post("/auth/student/recover", json={"email": "a@example.org"}).json() == known.json()
    assert outbox.tokens == {"a@example.org": first}
    assert client.post("/auth/student/recover", json={"email": access.GOOGLE_ADMIN_EMAIL}).status_code == 200
    assert access.GOOGLE_ADMIN_EMAIL not in outbox.tokens


def test_failed_mail_is_counted():
    store = Memory()

    def broken(email, name, token):
        raise RuntimeError("mail down")

    result = access.invite(store, ["1", "2", "0", "9"], broken)
    assert result == {"sent": 0, "skipped": 2, "failed": 2, "error": "mail down"}
    # 메일이 나가지 않은 학생은 미초대로 남아 다시 일괄 초대할 수 있다.
    assert access.invitation_states(store) == {"1": "not_invited", "2": "not_invited"}

def test_invitation_mail_uses_site_link(monkeypatch):
    sent = []
    mail.invitation_sender(lambda *args: sent.append(args))("a@example.org", "<김>", "token-value")
    to, subject, text, body = sent[0]
    assert to == "a@example.org" and subject == "[내비서] 수강생 계정 초대 안내"
    assert "https://naebiseo.com/auth/set-password?token=token-value" in text and "&lt;김&gt;" in body
    monkeypatch.delenv("GMAIL_USER", raising=False)
    with pytest.raises(gmail_sender.MailConfigError):
        gmail_sender.send_mail("a@example.org", "제목", "본문")


def test_view_does_not_mark_presence():
    store = Memory()
    actor = LoginUser(email="a@example.org", role="student")
    room.interact(store, actor, router.Action(kind="view", tab="a"))
    assert "room" not in store.state
    room.interact(store, actor, router.Action(kind="heartbeat", tab="a"))
    viewer = LoginUser(email="b@example.org", role="student")
    roster = room.interact(store, viewer, router.Action(kind="view", tab="b"))["roster"]
    assert [m["status"] for m in roster] == ["offline", "online", "online"]
    assert store.state["room"][0] == 1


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
    monkeypatch.setattr(room.time, "time", lambda: now + 46)
    assert act(0)["roster"][1]["status"] == "offline"
    act(0, "leave")
    assert act(1)["roster"][0]["status"] == "away"


def test_password_validation_never_echoes_secrets():
    from backend.main import app

    app.dependency_overrides[ClassroomStore] = Memory
    try:
        client = TestClient(app)
        for path, body in [("/auth/student", {"password": "sensitive" * 20}),
                           ("/auth/setup", {"token": "sensitive" * 5, "password": "sensitive"[:7], "password_confirm": "x"}),
                           ("/auth/setup/account", {"token": "sensitive"})]:
            result = client.post(path, json=body)
            assert result.status_code == 422
            assert "sensitiv" not in result.text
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
