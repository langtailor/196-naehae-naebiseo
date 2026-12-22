import os
import resend


def send_invitation(email: str, code: str, verification: str) -> None:
    if not os.getenv("RESEND_API_KEY") or not os.getenv("RESEND_FROM_EMAIL"):
        raise RuntimeError("메일 설정이 필요합니다.")
    origin = os.getenv("FRONTEND_URL", "https://naebiseo.com").rstrip("/")
    resend.Emails.send({
        "from": os.environ["RESEND_FROM_EMAIL"], "to": [email],
        "subject": "[내비서] 강의실 첫 로그인 안내",
        "text": f"{origin}/login 에서 등록 이메일과 초기 비밀번호 {code}를 입력하세요.\n"
                f"본인 인증 코드 {verification}를 입력하고 개인 비밀번호를 설정하세요.\n"
                "발급 후 30분 동안 한 번만 사용할 수 있습니다. 다른 사람에게 공유하지 마세요.",
    })
