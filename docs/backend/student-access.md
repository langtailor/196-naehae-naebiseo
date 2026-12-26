# 강의실 운영과 Supabase 전환 순서

강사는 허용된 Google 계정으로 로그인해 개인 관리실 `/admin`과 `/classroom`을 오간다. 수강생은 강사가 보낸 초대 메일의 링크에서 개인 비밀번호를 설정한 뒤 이메일과 비밀번호로 로그인해 `/classroom`만 사용한다. 비밀번호는 Argon2id 해시로 `users.password_hash`에 저장한다. 기존 student01 방식의 Supabase Auth 계정과 CSV는 사용하지 않는다.

## 운영 적용 전 확인

1. 배포 대상과 `backend/.env`의 `SUPABASE_URL`이 같은 프로젝트인지 확인한다. Google 로그인에는 같은 프로젝트의 `SUPABASE_PUBLISHABLE_KEY`를 사용한다. 이 값이 비어 있을 때만 기존 `SUPABASE_KEY`, `SUPABASE_ANON_KEY` 순으로 확인한다. 서버 전용 `SUPABASE_SECRET_KEY`(`sb_secret_`으로 시작하는 비밀 키)와 메일 발송용 `GMAIL_USER`(Google Workspace 주소), `GMAIL_APP_PASSWORD`(앱 비밀번호 16자리)를 FastAPI에 설정한다. 앱 비밀번호는 Google 계정의 2단계 인증을 켠 뒤 보안 → 앱 비밀번호에서 만든다. 초대 메일과 메일 관리의 메일 쓰기가 모두 이 계정으로 발송되며 발신자 이름은 Naebiseo로 붙는다. Workspace 발송 한도는 하루 약 2,000통이다. Next.js의 `BACKEND_URL`은 FastAPI 주소다.
2. Supabase SQL Editor에서 아래 조회로 컬럼을 확인하고 기존 데이터를 백업한다.

```sql
select table_name, column_name, data_type
from information_schema.columns
where table_schema='public' and table_name in ('Users','users')
order by table_name, ordinal_position;
```

3. 필수 컬럼은 id, name, email, team, role, status, avatar_id, last_login_at(타임스탬프), password_hash(nullable text)다. 이메일은 공백과 대소문자를 정리했을 때 고유해야 한다. 브라우저용 anon 및 authenticated 역할에 개인정보와 해시 조회 및 수정 권한이 없어야 한다.
4. 강사 이메일 한 행과 수강생 17명만 대상인지 확인한다. 팀은 1~4 또는 1팀~4팀이며 강사는 0팀이다. 기존 명단의 status가 NULL인 팀원과 active, enabled, 재학, 수강중, 활성 상태인 팀원이 강의실 인증 대상이다. 접근을 중단하려면 NULL로 비우지 말고 inactive로 설정한다. role은 프로젝트 역할이며 관리 권한은 부여하지 않는다.
5. `backend/migrations/classroom.sql`을 실행한다. 기존 회원을 수정하지 않고 비공개 상태 테이블, 회원 뷰, 서버 전용 읽기·쓰기 함수를 한 트랜잭션에서 만든다. 비밀번호 해시와 최근 로그인 시각은 이 함수로만 기록한다.

## 초대와 첫 로그인

관리실 주소록(`/admin/mail/address-book`)에서 수강생의 계정 상태(미초대, 초대됨·비밀번호 미설정, 설정 완료)와 최근 로그인을 확인한다. [미초대 학생 일괄 초대]는 아직 초대하지 않았고 비밀번호도 없는 학생 전체에게, [초대]·[재발송]은 한 명에게 보낸다. 발송 전마다 확인 창이 뜨며 설정 완료 학생은 제외된다. 재발송하면 이전 링크는 무효가 된다.

초대 메일은 `[내비서] 수강생 계정 초대 안내` 제목으로 Gmail(Google Workspace)을 통해 발송되고, 링크는 항상 운영 도메인 `https://naebiseo.com/auth/set-password?token=…`이다. 링크는 72시간 동안 한 번만 사용할 수 있으며 서버에는 토큰의 해시만 저장한다. 수강생은 등록 이메일(수정 불가)을 확인하고 8자 이상 비밀번호를 두 번 입력한다. 설정이 끝나면 로그인 화면으로 이동한다.

로그인 화면의 첫 로그인 설정과 비밀번호 찾기는 같은 링크 메일을 다시 보내며, 등록 여부와 관계없이 같은 안내를 보여 준다. 메일은 학생별 1분 간격·시간당 3회까지 보낸다. 로그인은 15분 내 5회 실패하면 일시 제한되고, 강의실 세션은 8시간 유지된다. 여러 브라우저에서 동시에 접속할 수 있다. 수강 종료 시 해당 학생의 status를 inactive로 변경한다.

## 접속 상태

강의실 화면은 15초마다 접속을 기록하고 4초마다 접속 상태를 조회한다. 45초 이상 기록이 없는 탭은 접속 종료로 본다. 같은 학생의 여러 탭은 한 명으로 계산하며, 탭 하나가 닫혀도 다른 탭이 있으면 접속 상태를 유지한다. 미접속 캐릭터는 반투명(0.35)과 회색 표시등, 접속 캐릭터는 선명하게 초록 표시등으로 보인다. 팀 채팅은 최근 40건을 유지한다. 회의 링크는 초대한 학생에게만 제공된다.
