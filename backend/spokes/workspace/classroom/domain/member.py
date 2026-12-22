import re


def team_number(user):
    match = re.fullmatch(r"(?:팀|team)?\s*([1-4])\s*팀?", str(user["team"]).strip(), re.I)
    return int(match[1]) if match else None


def active_student(user, admin_email):
    return (user["email"] and user["email"] != admin_email and team_number(user)
            and str(user["status"]).lower() in {"active", "enabled", "재학", "수강중", "활성"})
