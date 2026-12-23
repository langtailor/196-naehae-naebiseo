import hashlib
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


def invite(store, email, code, send):
    key, snap, user = account(store, email)
    state = snap["body"]
    now = time.time()
    sent = [t for t in state.get("sent", []) if now - t < 3600]
    if user["configured"] or len(sent) >= 3 or (sent and now - sent[-1] < 60):
        return False
    token = secrets.token_hex(6)
    state.update(sent=sent + [now], invitation=digest(code + ":" + token),
                 expires=now + 1800, failures=[])
    save(store, key, snap)
    send(email, code, token)
    return True


def login(store, email, password, verification="", new_password="", *, change=False):
    key, snap, user = account(store, email)
    state = snap["body"]
    now = time.time()
    failures = [t for t in state.get("failures", []) if now - t < 900]
    if len(failures) >= 5:
        raise HTTPException(429, "인증 시도 횟수를 초과했습니다. 15분 후 다시 시도하세요.")
    first = not user["configured"]
    if first and not change:
        ok = (state.get("expires", 0) > now and len(password) == 6 and password.isdigit()
              and secrets.compare_digest(state.get("invitation", ""), digest(password + ":" + verification)))
    else:
        ok = valid_password(user["password_hash"], password)
    if not ok:
        state["failures"] = failures + [now]
        save(store, key, snap)
        raise HTTPException(401, "인증 정보를 확인하세요. 처음이라면 첫 로그인 설정을 선택해 주세요.")
    if first or change:
        if not 10 <= len(new_password) <= 128 or new_password == password:
            raise HTTPException(422, "새 비밀번호는 기존과 다르게 10~128자로 설정하세요.")
        encoded = hasher.hash(new_password)
    else:
        if verification or new_password:
            raise HTTPException(400, "첫 로그인 설정을 해제하고 다시 로그인해 주세요.")
        encoded = None
    token = digest(email) + "." + secrets.token_urlsafe(32)
    snap["body"] = dict(session=digest(token), email=email, user_id=user["id"], expires=now + LIFETIME)
    save(store, key, snap, p_user=user["id"], p_hash=encoded, p_login=True)
    return token


def session_user(store, token, logout=False):
    key = "account:" + token.split(".", 1)[0]
    snap = store.read(key)
    state = snap["body"]
    if (state.get("expires", 0) > time.time()
            and secrets.compare_digest(state.get("session", ""), digest(token))):
        for row in snap["users"]:
            if (row["id"] == state["user_id"] and row["email"] == state["email"]
                    and student(row) and row["configured"]):
                if logout:
                    snap["body"] = {}
                    save(store, key, snap)
                return row["email"]
    raise HTTPException(401, "강의실에 다시 로그인하세요.")
