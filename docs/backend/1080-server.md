# 내비서 1080 서버

이 프로젝트에서 **1080**은 NVIDIA GeForce GTX 1080을 장착한 자체 서버의 이름이다. FastAPI의 기본 실행 포트는 `8080`이다.

## 현재 구성

2026년 12월 20일 확인 기준으로 1080 서버로의 이전은 계획 단계다. 기존 API 도메인은 이미 사용 중이다.

| 항목 | 확인한 내용 |
| --- | --- |
| DNS | Cloudflare에서 `naebiseo.com`의 DNS를 관리한다. |
| 웹 | `naebiseo.com`은 `www.naebiseo.com`으로 연결되며 Vercel에서 Next.js를 제공한다. |
| API | `api.naebiseo.com`의 CNAME은 Vercel을 가리킨다. 공개 FastAPI 명세에서 로그인, 타이타닉, 서울 CCTV 경로를 확인했다. |
| 데이터베이스와 인증 | FastAPI가 Supabase와 통신한다. |

[Next.js 라우팅 설정](../../frontend/next.config.ts)은 일반 `/api/*` 요청을 `BACKEND_URL`로, `/api/persona/*` 요청을 별도 `PERSONA_API_URL`로 전달한다. 이전 전 운영 환경에서 두 변수의 실제 값을 확인한다.

## 이전 계획

프런트엔드는 Vercel에 유지한다. 기존 `api.naebiseo.com` 주소를 재사용하고, 1080 서버에서 Cloudflare Tunnel과 FastAPI를 함께 실행하는 구성이다.

```text
Next.js (Vercel)
    ↓ https://api.naebiseo.com
Cloudflare Tunnel
    ↓ http://127.0.0.1:8080
1080 서버의 FastAPI (backend/main.py)
    ↓
Supabase
```

Persona는 별도 서비스이며 기본 포트는 `8081`이다. 이전할 경우 별도의 연결 경로를 확인한다.

## 전환 순서

1. 기존 DNS 레코드와 운영 환경의 연결 설정을 기록해 복구할 수 있도록 준비한다.
2. 1080 서버에 [백엔드 의존성](../../backend/requirements.txt)을 설치하고 [환경변수 예시](../../backend/.env.example)를 참고해 서버 환경변수를 설정한다. 수강생과 강사는 [Supabase Auth 계정](student-access.md)을 사용한다. 비밀번호, 해시값, API 키는 저장소에 기록하지 않는다.
3. `backend/`에서 `python -m uvicorn main:app --host 127.0.0.1 --port 8080`으로 실행한다. 기존 DNS를 유지한 채 로그인, 수강생 메일 발송 차단, 타이타닉 및 서울 CCTV API를 검증한다.
4. 터널을 통해 1080 서버에 정상적으로 연결되는지 확인한 뒤 기존 API 도메인의 DNS를 전환한다. 웹에서 로그인과 API 호출을 다시 확인하고, 문제가 발생하면 기존 연결 설정으로 복구한다.
