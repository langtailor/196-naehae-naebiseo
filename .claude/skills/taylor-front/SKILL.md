---
name: taylor-front
description: "프론트엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd frontend
npm ci
npm run dev
```

## 필수 규칙 (MUST)

1. **MUST** 모든 명령은 저장소 루트에서 시작해 `frontend` 폴더로 이동한 뒤 실행한다. `frontend/package.json`이 없으면 멈추고 사용자에게 알린다.
2. **MUST** Node.js 버전을 먼저 확인한다. `node -v` 결과가 `v20` 이상이어야 하고, 미만이면 멈추고 보고한다.
3. **MUST** `npm ci`는 아래 경우에만 실행한다. `npm ci`는 `node_modules`를 통째로 지우고 다시 설치하므로 매번 돌리지 않는다.
   - `node_modules` 폴더가 없을 때
   - `package-lock.json`이 마지막 실행 이후 바뀌었을 때 (`git diff --name-only HEAD@{1} -- package-lock.json`에 나오거나 작업 중 수정함)
   - 서버 기동 시 `Module not found` 또는 `Cannot find module` 오류가 났을 때
4. **MUST** `package-lock.json`이 없으면 `npm ci`가 실패하므로 멈추고 보고한다. 임의로 `npm install`로 바꿔 실행하지 않는다.
5. **MUST** `.env.local` 파일이 있는지 확인한다. 없으면 멈추고 보고한다. 파일 내용(키 값)은 출력하지 않는다.
6. **MUST** 서버를 띄우기 전에 3000 포트 사용 여부를 확인한다. 이미 사용 중이면 해당 프로세스를 임의로 종료하지 말고, 프로세스 이름과 PID를 보고한 뒤 사용자 지시를 기다린다. Next.js가 자동으로 3001 등 다른 포트로 넘어가지 않게 한다.
7. **MUST** `npm run dev`는 계속 떠 있는 프로세스이므로 **백그라운드로 실행**하고, 기동 후 헬스 체크로 성공을 확인한다. 응답이 없으면 로그의 마지막 30줄을 보고한다.
8. **MUST** 백엔드(`http://127.0.0.1:8080/docs`)가 떠 있는지도 확인해 함께 보고한다. 꺼져 있으면 `/taylor-back` 실행이 필요하다고 알린다. 백엔드를 직접 띄우지는 않는다.
9. **MUST** 실행 결과는 3줄로 보고한다: Node 버전 / 프론트 주소(`http://localhost:3000`) / 패키지 설치 여부와 백엔드 상태.