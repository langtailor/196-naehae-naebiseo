import os
import smtplib
import ssl
from contextlib import contextmanager
from email.message import EmailMessage
from email.utils import formataddr, make_msgid

SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 465
SENDER_NAME = "Naebiseo"


class MailConfigError(Exception):
    pass


class MailSendError(Exception):
    pass


def _credentials() -> tuple[str, str]:
    # Google Workspace 계정과 앱 비밀번호(16자리, 공백 무시)로 보낸다. 서버 환경변수에만 둔다.
    user = (os.getenv("GMAIL_USER") or "").strip()
    password = (os.getenv("GMAIL_APP_PASSWORD") or "").replace(" ", "")
    if not user or not password:
        raise MailConfigError("메일 발송 설정(GMAIL_USER, GMAIL_APP_PASSWORD)이 없습니다.")
    return user, password


def _send(smtp: smtplib.SMTP_SSL, user: str, to: str, subject: str, text: str, html: str | None) -> str:
    message = EmailMessage()
    message["From"] = formataddr((SENDER_NAME, user))
    message["To"] = to
    message["Subject"] = subject
    message["Message-ID"] = make_msgid(domain=user.rsplit("@", 1)[-1])
    message.set_content(text)
    if html:
        message.add_alternative(html, subtype="html")
    try:
        smtp.send_message(message)
    except (smtplib.SMTPException, OSError) as error:
        raise MailSendError(f"Gmail로 메일을 보내지 못했습니다: {error}") from error
    return message["Message-ID"]


@contextmanager
def gmail_session():
    """Gmail SMTP에 한 번 로그인해 여러 통을 보낸다. send(to, subject, text, html=None)를 넘겨준다."""
    user, password = _credentials()
    try:
        smtp = smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, context=ssl.create_default_context(), timeout=20)
        smtp.login(user, password)
    except smtplib.SMTPAuthenticationError as error:
        raise MailSendError("Gmail 로그인에 실패했습니다. GMAIL_USER와 앱 비밀번호를 확인하세요.") from error
    except (smtplib.SMTPException, OSError) as error:
        raise MailSendError(f"Gmail 서버에 연결하지 못했습니다: {type(error).__name__}") from error
    try:
        yield lambda to, subject, text, html=None: _send(smtp, user, to, subject, text, html)
    finally:
        try:
            smtp.quit()
        except (smtplib.SMTPException, OSError):
            pass


def send_mail(to: str, subject: str, text: str, html: str | None = None) -> str:
    with gmail_session() as send:
        return send(to, subject, text, html)
