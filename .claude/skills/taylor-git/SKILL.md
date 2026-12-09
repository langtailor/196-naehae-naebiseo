---
name: taylor-git
description: "깃허브에 푸시하는 명령어" 
disable-model-invocation: true
---


```
git add .
git commit -m "$message"
git push
```

## 필수 규칙 (MUST)

1. **MUST** `$message`는 Claude가 실행할 때마다 **현재 변경 내용(diff)을 직접 분석해서 새로 만든다.**
   - 고정 문구, 예시 문구, 이전 커밋 메시지를 그대로 쓰지 않는다.
   - `update`, `fix`, `수정`, `변경`처럼 무엇이 바뀌었는지 알 수 없는 메시지는 쓰지 않는다.
2. **MUST** 메시지를 만들기 전에 아래 명령으로 변경 내용을 확인한다.
   ```powershell
   git status --short
   git diff --staged --stat
   git diff --staged
   ```
3. **MUST** 메시지 형식은 Conventional Commits를 따른다.
   - 첫 줄: `타입(범위): 한글 요약` (50자 이내, 마침표 없음)
   - 타입: `feat` 기능 추가 · `fix` 버그 수정 · `refactor` 구조 개선 · `docs` 문서 · `test` 테스트 · `chore` 설정·빌드 · `style` 포맷
   - 범위: 변경이 가장 많은 폴더나 모듈 이름 (예: `harness`, `tools`, `backend`, `flutter`)
   - 파일 3개 이상이 바뀌었거나 변경 이유가 중요하면 본문에 `- ` 목록으로 2~4줄을 추가한다.
4. **MUST** 사용자가 인자(`$ARGUMENTS`)를 줬다면 그 내용을 메시지에 반영하되, 실제 diff와 맞지 않으면 diff를 기준으로 삼는다.
5. **MUST** 다음 상황에서는 커밋하지 않고 멈춘 뒤 사용자에게 알린다.
   - 변경 사항이 없을 때
   - `.env`, `*.pem`, `*.key`, `credentials*`, `secrets*` 파일이 스테이징됐을 때
   - 서로 관련 없는 변경이 섞여 하나의 메시지로 설명할 수 없을 때 (분리할 커밋 목록을 제안한다)
6. **MUST** push가 실패하면 원인(원격 브랜치 앞섬, 인증 실패 등)을 보고하고, `--force`는 절대 쓰지 않는다.

## 실행 순서

1. 변경 파일 스테이징
   ```powershell
   git add -A
   git status --short
   ```
2. 위 필수 규칙 2번의 명령으로 diff를 읽고, 규칙 3번 형식에 맞춰 `$message`를 생성한다.
3. 커밋과 푸시
   - 첫 줄만 있을 때:
     ```powershell
     $message = "<Claude가 생성한 첫 줄>"
     git commit -m "$message"
     git push
     ```
   - 본문이 있을 때:
     ```powershell
     $message = "<Claude가 생성한 첫 줄>"
     $body = @"
     - <변경 내용 1>
     - <변경 내용 2>
     "@
     git commit -m "$message" -m "$body"
     git push
     ```
4. 결과 보고: 사용한 커밋 메시지, 커밋 해시(`git log -1 --oneline`), 푸시한 브랜치를 3줄로 알린다.

## 메시지 예시 (형식 참고용, 그대로 복사 금지)

- `feat(tools): edit_file에 diff 기반 수정 추가`
- `fix(harness): bash 도구 타임아웃 시 루프 종료 오류 수정`
- `docs(decisions): 모델 서빙을 vLLM으로 고정한 이유 기록`