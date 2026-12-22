# 강의실 운영과 Supabase 전환 순서

강사는 허용된 Google 계정으로 로그인해 개인 관리실 `/admin`과 `/classroom`을 오간다. 수강생은 이메일로 로그인해 `/classroom`만 사용한다. 기존 student01 방식의 Supabase Auth 계정과 CSV는 새 로그인에 사용하지 않는다.

## 운영 적용 전 확인

1. 배포 대상과 `backend/.env`의 `SUPABASE_URL`이 같은 프로젝트인지 확인한다. Google 로그인에는 같은 프로젝트의 `SUPABASE_PUBLISHABLE_KEY`를 사용한다. 이 값이 비어 있을 때만 기존 `SUPABASE_KEY`, `SUPABASE_ANON_KEY` 순으로 확인한다. 서버 전용 `SUPABASE_SECRET_KEY`(`sb_secret_`으로 시작하는 비밀 키)와 `RESEND_API_KEY`, 인증된 `RESEND_FROM_EMAIL`, `FRONTEND_URL`을 FastAPI에 설정한다. Next.js의 `BACKEND_URL`은 FastAPI 주소다. Docker와 직접 DB 연결은 필요 없다.
2. Supabase SQL Editor에서 아래 조회로 컬럼을 확인하고 기존 데이터를 백업한다. 대소문자를 구분하는 `public."Users"`가 우선이며 없으면 `public.users`를 사용한다. 두 테이블이 모두 있다면 대상이 맞는지 확인한다.

```sql
select table_name, column_name, data_type
from information_schema.columns
where table_schema='public' and table_name in ('Users','users')
order by table_name, ordinal_position;
```

3. 필수 컬럼은 id, name, email, team, role, status, avatar_id, last_login_at(타임스탬프), password_hash(충분한 길이의 nullable text)다. 기존 created_at과 auth_user_id는 변경하지 않는다. 이메일은 공백과 대소문자를 정리했을 때 고유해야 한다. 기존 해시가 있다면 Argon2id 호환 여부를 먼저 확인한다. 브라우저용 anon 및 authenticated 역할에 개인정보와 해시 조회 및 수정 권한이 없어야 한다.
4. 강사 이메일 한 행과 수강생 17명만 대상인지 확인한다. 팀은 1~4 또는 1팀~4팀이며 순서대로 4, 4, 5, 4석이다. 기존 명단의 status가 NULL인 팀원과 active, enabled, 재학, 수강중, 활성 상태인 팀원이 강의실 인증 대상이다. 접근을 중단하려면 NULL로 비우지 말고 inactive로 설정한다. role은 프로젝트 역할이며 관리 권한은 부여하지 않는다. 명단이나 열이 다르면 적용 전에 매핑부터 조정한다.
5. `backend/migrations/classroom.sql`을 실행한다. 기존 회원을 수정하지 않고 비공개 상태 테이블, 회원 뷰, 서버 전용 읽기·쓰기 함수를 한 트랜잭션에서 만든다. 기존 테이블에 직접 권한을 넓히지 않는다. 테스트 계정으로 먼저 확인한 후 수업에 사용한다. 이전 버전으로 복귀할 경우 신규 발송을 중지하고 프론트와 백엔드를 함께 복귀시킨다. 이미 설정한 해시와 상태는 보존한다.

## 첫 로그인과 수업

강의실의 강의 관리에서 전체, 팀 또는 학생 한 명을 선택해 발송을 확인한다. 비밀번호가 비어 있는 학생만 대상이다. 6자리 번호는 개별 또는 공통으로, 일회성 코드는 개인별로 발급된다. 30분 동안 유효하며 재발급은 1분 간격, 시간당 최대 3회다. 발송이 실패하면 설정을 확인한 후 재발송한다.

수강생은 첫 로그인 설정에서 두 값과 새 비밀번호를 제출한다. 이후 이메일과 개인 비밀번호로 접속한다. 15분 내 5회 실패하면 일시 제한되고 세션은 8시간 후 만료된다. 수강 종료 시 해당 학생의 status를 inactive로 변경한다.

접속 상태는 10초 간격으로 동기화하며 40초 이상 응답이 없는 탭은 정리한다. 팀 채팅은 최근 40건을 유지한다. 회의 링크는 초대한 학생에게만 제공된다.
