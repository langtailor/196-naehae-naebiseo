"""Generate a users.password_hash value locally, without passing a password in argv."""
import hashlib
import secrets
from getpass import getpass

ITERATIONS = 600_000
PREFIX = f"pbkdf2_sha256${ITERATIONS}"


def _digest(password: str, salt: bytes) -> bytes:
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)


def hash_password(password: str) -> str:
    if not password.strip():
        raise ValueError("빈 비밀번호는 사용할 수 없습니다.")
    salt = secrets.token_bytes(16)
    return f"{PREFIX}${salt.hex()}${_digest(password, salt).hex()}"


def verify_password(password: str, encoded: str | None) -> bool:
    # Use the same work factor for missing and malformed records.
    try:
        prefix, salt_hex, digest_hex = (encoded or "").rsplit("$", 2)
        salt, expected = bytes.fromhex(salt_hex), bytes.fromhex(digest_hex)
        if prefix != PREFIX or len(salt) != 16 or len(expected) != 32:
            raise ValueError
    except ValueError:
        salt, expected = bytes(16), b""
    return secrets.compare_digest(_digest(password, salt), expected) and bool(password.strip())


if __name__ == "__main__":
    first = getpass("새 비밀번호: ")
    if not first.strip() or first != getpass("비밀번호 확인: "):
        raise SystemExit("비밀번호가 비어 있거나 일치하지 않습니다.")
    print(hash_password(first))
