import logging
import secrets
import time

from fastapi import HTTPException

from backend.shared.auth.login.use_cases.interactors.login_interactor import GOOGLE_ADMIN_EMAIL
from ..domain.member import team_number
from .access import student, invite


def require(condition, message="이 공간에 접근할 권한이 없습니다."):
    if not condition:
        raise HTTPException(403, message)


def target_students(users, target):
    return [row for row in users if student(row) and target in {
        "all", "team:" + str(team_number(row)), "user:" + row["id"]}]


def interact(store, actor, action):
    for _ in range(5):
        snap = store.read("room")
        result = process(snap, actor, action)
        if store.write("room", snap):
            return result
    raise HTTPException(409, "잠시 후 다시 시도하세요.")


def process(snap, actor, action):
    now = time.time()
    room = snap["body"]
    admin = actor.role == "admin" and actor.email == GOOGLE_ADMIN_EMAIL
    users = [u for u in snap["users"] if student(u) or u["email"] == GOOGLE_ADMIN_EMAIL]
    me = next((u for u in users if u["email"] == actor.email), None)
    require(me and (admin or student(me)), "등록된 강의실 계정을 확인해 주세요.")
    uid = me["id"]
    profiles = room.setdefault("profiles", {})
    tabs = room.setdefault("tabs", {})
    places = room.setdefault("places", {})
    meeting = room.get("meeting")
    chats = room.setdefault("chats", {})
    tab = uid + ":" + action.tab
    for key, value in list(tabs.items()):
        if now - value["seen"] > 40:
            del tabs[key]

    def online(member):
        return [v for v in tabs.values() if v["uid"] == member]

    def home(user):
        return "teacher" if user["email"] == GOOGLE_ADMIN_EMAIL else f"team:{team_number(user)}"

    kind = action.kind
    if kind == "leave":
        tabs.pop(tab, None)
        if admin and not online(uid):
            room["teacher_away"] = now
        return None
    if admin:
        room["teacher_away"] = False
    if not online(uid):
        places[uid] = home(me)
    tabs[tab] = {"uid": uid, "seen": now, "away": action.away}
    target = action.target
    if kind == "move":
        require(target in {"lobby", home(me)} or (admin and target in {f"team:{i}" for i in range(1, 5)}))
        places[uid] = target
    elif kind == "invite":
        require(admin)
        selected = target_students(users, target)
        require(selected, "초대할 학생을 선택해 주세요.")
        if not meeting:
            meeting = room["meeting"] = {"invited": [], "link": ""}
        meeting["invited"] = sorted(set(meeting["invited"]) | {u["id"] for u in selected})
        if action.link:
            meeting["link"] = action.link
        places[uid] = "meeting"
    elif kind == "join":
        require(meeting and (admin or uid in meeting["invited"]))
        places[uid] = "meeting"
    elif kind == "end":
        require(admin)
        meeting = room["meeting"] = None
        for u in users:
            if places.get(u["id"]) == "meeting":
                places[u["id"]] = home(u)
    elif kind == "notice":
        require(admin)
        room["notice"] = action.text.strip()
    elif kind == "chat":
        require(target in {f"team:{i}" for i in range(1, 5)} and (admin or target == home(me)))
        require(action.text.strip(), "메시지를 입력하세요.")
        messages = chats.setdefault(target, [])
        messages.append(dict(name=me["name"], text=action.text.strip(), time=int(now)))
        del messages[:-40]
    elif kind == "profile":
        require(not admin)
        profiles[uid] = dict(avatar=action.avatar, github=action.github, agent=action.agent,
                             project=action.project)
    allowed = bool(meeting and (admin or uid in meeting["invited"]))
    roster = []
    for u in users:
        key = u["id"]
        profile = profiles.get(key, {})
        sessions = online(key)
        place = places.get(key, home(u)) if sessions else home(u)
        status = "away" if home(u) == "teacher" and now - room.get("teacher_away", 0) < 40 else "offline"
        if sessions:
            status = "away" if all(t["away"] for t in sessions) else (
                "meeting" if place == "meeting" else "online")
        item = dict(id=key, name=u["name"], role=u["role"], team=None if home(u) == "teacher" else team_number(u),
                    avatar=str(profile.get("avatar") or u["avatar_id"] or key),
                    place=place, status=status)
        if admin:
            item.update(configured=u["configured"], github=profile.get("github"), project=profile.get("project"))
        roster.append(item)
    return dict(admin=admin, roster=roster, notice=room.get("notice", ""),
                me=dict(id=uid, email=actor.email, last_login_at=me["last_login_at"], **profiles.get(uid, {})),
                meeting={"link": meeting["link"]} if allowed else None,
                chats={key: value for key, value in chats.items() if admin or key == home(me)})


def invite_students(store, target, shared_code, send_invitation):
    users = target_students(store.read("room")["users"], target)
    if not users:
        raise HTTPException(422, "발송할 대상이 없습니다.")
    shared = f"{secrets.randbelow(1000000):06d}" if shared_code else None
    sent = skipped = failed = 0
    for user in users:
        if user["configured"]:
            skipped += 1
            continue
        try:
            code = shared or f"{secrets.randbelow(1000000):06d}"
            if invite(store, user["email"], code, send_invitation):
                sent += 1
            else:
                skipped += 1
        except Exception as error:
            logging.warning("Classroom invitation failed (%s)", type(error).__name__)
            failed += 1
    return {"sent": sent, "skipped": skipped, "failed": failed}
