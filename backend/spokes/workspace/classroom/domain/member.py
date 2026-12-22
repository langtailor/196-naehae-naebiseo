import re


def team_number(user):
    match = re.fullmatch(r"(?:팀|team)?\s*([1-4])\s*팀?", str(user["team"]).strip(), re.I)
    return int(match[1]) if match else None


def active_student(user, admin_email):
    if not user["email"] or user["email"] == admin_email or not team_number(user):
        return False
    # 최초 일괄 등록 명단은 status가 NULL이다. 명시된 비활성 상태는 거부한다.
    status = user["status"]
    return status is None or str(status).lower() in {"active", "enabled", "재학", "수강중", "활성"}
