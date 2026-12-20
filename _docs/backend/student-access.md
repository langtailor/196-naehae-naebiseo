# 수업 계정 관리

홈의 수강생 로그인은 `/login`으로 연결된다. 수강생과 Google 강사는 같은 `/admin`과 `/admin/mail` 화면을 사용한다. 수강생에게는 예시 메일만 표시한다. 실제 발송 API는 허용된 Google 강사만 호출할 수 있다.

## 계정 발급과 수업 종료

`backend/`에서 실행한다. 관리 명령에만 Supabase의 서버용 `SUPABASE_SECRET_KEY`가 필요하다. 로그인과 세션 확인에는 `SUPABASE_URL`과 `SUPABASE_PUBLISHABLE_KEY` 또는 `SUPABASE_KEY`를 사용한다.

먼저 실제 배포 환경의 Google 인증 리디렉션 호스트와 대상 프로젝트를 대조한다. 2026년 12월 20일 확인한 운영 프로젝트 ID는 `wmdtmxbbiarabkfyycix`다. 당시 로컬 설정의 프로젝트는 운영과 달랐다. 아래 명령은 대상이 일치해야 실행된다. 로컬에서 로그인까지 시험하려면 공개 키도 동일한 프로젝트에서 발급한 값을 사용한다.

- 최초 발급은 `python -m launcher.login.service.students create --project-ref wmdtmxbbiarabkfyycix`로 실행한다. 기존 계정은 건너뛰고 비밀번호를 변경하지 않는다.
- 운영용 배포 파일은 `backend/.env.students.wmdtmxbbiarabkfyycix.csv`다. 각 프로젝트의 파일과 비밀번호는 별도로 관리한다. 각 학생에게 본인의 행만 전달한다. 파일 전체를 공유하거나 커밋하지 않는다. 배포 후 안전하게 보관하거나 삭제한다. 기존 계정의 비밀번호는 재발급 명령으로 복구되지 않는다.
- 수업 종료 시 `python -m launcher.login.service.students disable --project-ref wmdtmxbbiarabkfyycix`로 일괄 비활성화한다. 같은 반을 다시 열 때만 `python -m launcher.login.service.students enable --project-ref wmdtmxbbiarabkfyycix`을 사용한다.
- 개별 비활성화는 Supabase Auth 해당 사용자의 `app_metadata.enabled`를 false로 설정한다. 다음 로그인과 세션 조회부터 반영된다.

수강생 아이디는 `student01`부터 `student17`까지다. 내부 이메일 주소는 실제 메일을 받지 않는 식별자다. FastAPI는 등록된 식별자와 `app_metadata.role`이 student인지, `enabled`가 true인지 확인한다. 기존 `public.users` 및 공용 비밀번호는 인증에 사용하지 않는다.
