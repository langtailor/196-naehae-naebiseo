import hashlib
import logging
import secrets
import time

from argon2 import PasswordHasher, Type
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import HTTPException

from backend.shared.auth.login.use_cases.interactors.login_interactor import GOOGLE_ADMIN_EMAIL
from ..domain.member import active_student

hasher = PasswordHasher(type=Type.ID)
LIFETIME = 8 * 3600
COOKIE = "naebiseo_classroom"
MAX_SESSIONS = 5
# 초대 링크 상태는 한 곳(invitations)에 학생 id별로 둔다. 토큰 원문은 저장하지 않는다.
INVITATIONS = "invitations"
INVITE_LIFETIME = 72 * 3600
LINK_FAILED = "링크가 만료되었거나 이미 사용되었거나 올바르지 않습니다. 로그인 화면의 첫 로그인 설정에서 다시 요청해 주세요."


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def valid_password(encoded, password):
    try:
        return bool(encoded) and hasher.verify(encoded, password)
    except (VerificationError, InvalidHashError):
        return False


def student(row):
    return active_student(row, GOOGLE_ADMIN_EMAIL)


def account(store, email):
    key = "account:" + digest(email)
    snap = store.read(key, email)
    if len(snap["users"]) != 1 or not student(snap["users"][0]):
        raise HTTPException(401, "이메일 또는 비밀번호를 확인해 주세요.")
    return key, snap, snap["users"][0]


def save(store, key, snap, **changes):
    if not store.write(key, snap, **changes):
        raise HTTPException(409, "다른 요청이 처리되었습니다. 다시 시도해 주세요.")


def invitation_states(store):
    # 학생 id(문자열) → not_invited(미초대), invited(초대됨·비밀번호 미설정), password_set(설정 완료)
    snap = store.read(INVITATIONS)
    return {u["id"]: "password_set" if u["configured"] else "invited" if u["id"] in snap["body"] else "not_invited"
            for u in snap["users"] if student(u)}


def _issue(entries, user, now):
    token = secrets.token_urlsafe(32)
    sent = [t for t in entries.get(user["id"], {}).get("sent", []) if now - t < 3600]
    entries[user["id"]] = dict(token=digest(token), expires=now + INVITE_LIFETIME, sent=sent + [now])
    return token


def _deliver(issued, send):
    # 발송에 실패한 학생 id와 첫 실패 사유(관리자 화면 표시용)를 돌려준다.
    failed, reason = [], None
    for user, token in issued:
        try:
            send(user["email"], user["name"], token)
        except Exception as error:
            logging.warning("Classroom invitation failed (%s: %s)", type(error).__name__, error)
            failed.append(user["id"])
            reason = reason or (str(error) or type(error).__name__)[:200]
    return failed, reason


def _withdraw(store, ids):
    # 메일이 나가지 않은 학생은 초대 전 상태로 되돌려 다시 일괄 초대할 수 있게 한다.
    for _ in range(5):
        snap = store.read(INVITATIONS)
        for uid in ids:
            snap["body"].pop(uid, None)
        if store.write(INVITATIONS, snap):
            return


def invite(store, ids, send):
    # ids가 None이면 아직 초대하지 않았고 비밀번호도 없는 학생 전체가 대상이다.
    for _ in range(5):
        snap = store.read(INVITATIONS)
        entries = snap["body"]
        now = time.time()
        students = [u for u in snap["users"] if student(u)]
        if ids is None:
            targets = [u for u in students if not u["configured"] and u["id"] not in entries]
            skipped = len(students) - len(targets)
        else:
            chosen = [u for u in students if u["id"] in set(ids)]
            targets = [u for u in chosen if not u["configured"]]
            skipped = len(set(ids)) - len(targets)
        if not targets:
            return {"sent": 0, "skipped": skipped, "failed": 0, "error": None}
        # 토큰을 먼저 저장한 뒤 발송해 충돌로 다시 시도해도 메일이 중복되지 않게 한다.
        issued = [(u, _issue(entries, u, now)) for u in targets]
        if store.write(INVITATIONS, snap):
            failed, reason = _deliver(issued, send)
            if failed:
                _withdraw(store, failed)
            return {"sent": len(issued) - len(failed), "skipped": skipped, "failed": len(failed), "error": reason}
    raise HTTPException(409, "잠시 후 다시 시도하세요.")


def recover(store, email, send):
    # 첫 로그인 설정·비밀번호 찾기. 등록된 학생에게만, 1분 간격·시간당 3회까지 보낸다.
    for _ in range(5):
        snap = store.read(INVITATIONS)
        entries = snap["body"]
        now = time.time()
        user = next((u for u in snap["users"] if u["email"] == email and student(u)), None)
        if not user:
            return
        sent = [t for t in entries.get(user["id"], {}).get("sent", []) if now - t < 3600]
        if len(sent) >= 3 or (sent and now - sent[-1] < 60):
            return
        token = _issue(entries, user, now)
        if store.write(INVITATIONS, snap):
            _deliver([(user, token)], send)
            return


def _invited(snap, token):
    now = time.time()
    hashed = digest(token)
    for uid, entry in snap["body"].items():
        if secrets.compare_digest(entry.get("token", ""), hashed) and entry.get("expires", 0) > now:
            user = next((u for u in snap["users"] if u["id"] == uid and student(u)), None)
            if user:
                return user
    raise HTTPException(400, LINK_FAILED)


def setup_email(store, token):
    return _invited(store.read(INVITATIONS), token)["email"]


def set_password(store, token, password):
    for _ in range(5):
        snap = store.read(INVITATIONS)
        user = _invited(snap, token)
        # 링크는 한 번만 쓸 수 있다. 발송 기록만 남기고 토큰을 지운다.
        snap["body"][user["id"]] = dict(sent=snap["body"][user["id"]].get("sent", []))
        if store.write(INVITATIONS, snap, p_user=user["id"], p_hash=hasher.hash(password)):
            return
    raise HTTPException(409, "잠시 후 다시 시도하세요.")


def login(store, email, password):
    key, snap, user = account(store, email)
    state = snap["body"]
    now = time.time()
    failures = [t for t in state.get("failures", []) if now - t < 900]
    if len(failures) >= 5:
        raise HTTPException(429, "인증 시도 횟수를 초과했습니다. 15분 후 다시 시도하세요.")
    if not valid_password(user["password_hash"], password):
        state["failures"] = failures + [now]
        save(store, key, snap)
        raise HTTPException(401, "이메일 또는 비밀번호를 확인해 주세요. 처음이라면 첫 로그인 설정을 선택해 주세요.")
    token = digest(email) + "." + secrets.token_urlsafe(32)
    # 여러 브라우저에서 접속해도 각 세션을 유지하고, 오래된 세션부터 정리한다.
    sessions = {k: v for k, v in state.get("sessions", {}).items() if v > now}
    sessions[digest(token)] = now + LIFETIME
    sessions = dict(sorted(sessions.items(), key=lambda item: item[1])[-MAX_SESSIONS:])
    snap["body"] = dict(sessions=sessions, email=email, user_id=user["id"])
    save(store, key, snap, p_user=user["id"], p_login=True)
    return token


def session_user(store, token, logout=False):
    key = "account:" + token.split(".", 1)[0]
    snap = store.read(key)
    state = snap["body"]
    sessions = state.get("sessions", {})
    expires = sessions.get(digest(token), 0)
    if expires > time.time():
        for row in snap["users"]:
            if row["id"] == state["user_id"] and row["email"] == state["email"] and student(row):
                if logout:
                    sessions.pop(digest(token))
                    save(store, key, snap)
                return row["email"]
    raise HTTPException(401, "강의실에 다시 로그인하세요.")
