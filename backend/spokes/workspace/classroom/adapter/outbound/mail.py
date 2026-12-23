import html
import os

import resend

# 초대 링크는 항상 운영 도메인으로 보낸다.
SITE_URL = "https://naebiseo.com"
SENDER_NAME = "Naebiseo"


def send_invitation(email: str, name: str | None, token: str) -> None:
    api_key = os.getenv("RESEND_API_KEY")
    sender = os.getenv("RESEND_FROM_EMAIL")
    if not api_key or not sender:
        raise RuntimeError("메일 설정(RESEND_API_KEY, RESEND_FROM_EMAIL)이 필요합니다.")
    resend.api_key = api_key
    link = f"{SITE_URL}/auth/set-password?token={token}"
    plain = f"{name}님, 안녕하세요." if name else "안녕하세요."
    greeting = html.escape(plain)
    resend.Emails.send({
        "from": sender if "<" in sender else f"{SENDER_NAME} <{sender}>",
        "to": [email],
        "subject": "[내비서] 수강생 계정 초대 안내",
        "html": (
            f"<p>{greeting}</p>"
            "<p>내비서 실시간 AI 강의실에 초대합니다.</p>"
            "<p>아래 버튼을 클릭하여 최초 1회 사용할 비밀번호를 설정해 주세요.</p>"
            f'<p><a href="{link}" style="display:inline-block;padding:10px 18px;border-radius:8px;'
            'background:#006655;color:#ffffff;text-decoration:none;font-weight:700">내 비밀번호 설정하기</a></p>'
            "<p>비밀번호 설정이 완료되면 등록된 이메일과 비밀번호로 강의실에 로그인할 수 있습니다.</p>"
            "<p>초대 링크는 발송 후 72시간 안에 사용해 주세요.</p>"
            "<p>Taylor<br>Naebiseo</p>"
        ),
        "text": (
            f"{plain}\n\n내비서 실시간 AI 강의실에 초대합니다.\n"
            f"아래 링크에서 최초 1회 사용할 비밀번호를 설정해 주세요.\n{link}\n\n"
            "비밀번호 설정이 완료되면 등록된 이메일과 비밀번호로 강의실에 로그인할 수 있습니다.\n"
            "초대 링크는 발송 후 72시간 안에 사용해 주세요.\n\nTaylor\nNaebiseo"
        ),
    })
