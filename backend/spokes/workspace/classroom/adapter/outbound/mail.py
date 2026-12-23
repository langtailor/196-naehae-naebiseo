import html

from backend.shared.mail.gmail_sender import send_mail

# 초대 링크는 항상 운영 도메인으로 보낸다.
SITE_URL = "https://naebiseo.com"
SUBJECT = "[내비서] 수강생 계정 초대 안내"


def invitation_sender(send):
    """send(to, subject, text, html)로 초대 메일을 보내는 함수(email, name, token)를 만든다."""

    def send_invitation(email: str, name: str | None, token: str) -> None:
        link = f"{SITE_URL}/auth/set-password?token={token}"
        plain = f"{name}님, 안녕하세요." if name else "안녕하세요."
        text = (
            f"{plain}\n\n내비서 실시간 AI 강의실에 초대합니다.\n"
            f"아래 링크에서 최초 1회 사용할 비밀번호를 설정해 주세요.\n{link}\n\n"
            "비밀번호 설정이 완료되면 등록된 이메일과 비밀번호로 강의실에 로그인할 수 있습니다.\n"
            "초대 링크는 발송 후 72시간 안에 사용해 주세요.\n\nTaylor\nNaebiseo"
        )
        body = (
            f"<p>{html.escape(plain)}</p>"
            "<p>내비서 실시간 AI 강의실에 초대합니다.</p>"
            "<p>아래 버튼을 클릭하여 최초 1회 사용할 비밀번호를 설정해 주세요.</p>"
            f'<p><a href="{link}" style="display:inline-block;padding:10px 18px;border-radius:8px;'
            'background:#006655;color:#ffffff;text-decoration:none;font-weight:700">내 비밀번호 설정하기</a></p>'
            "<p>비밀번호 설정이 완료되면 등록된 이메일과 비밀번호로 강의실에 로그인할 수 있습니다.</p>"
            "<p>초대 링크는 발송 후 72시간 안에 사용해 주세요.</p>"
            "<p>Taylor<br>Naebiseo</p>"
        )
        send(email, SUBJECT, text, body)

    return send_invitation


# 한 통씩 보낼 때(첫 로그인 설정·비밀번호 찾기) 쓰는 기본 발송 함수
send_invitation = invitation_sender(send_mail)
