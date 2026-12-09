---
name: taylor-back
description: "백엔드 서버 실행 명령어"
disable-model-invocation:  true
---

```
cd backend
conda init powershell
& "$(conda info --base)\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload
```

# 테일러 백엔드 실행

## 필수 규칙 (MUST)

1. **MUST** 모든 명령은 저장소 루트에서 시작해 `backend` 폴더로 이동한 뒤 실행한다. `backend/main.py`가 없으면 멈추고 사용자에게 알린다.
2. **MUST** `conda init powershell`은 실행하지 않는다. 이 명령은 PowerShell 프로필 파일을 고치므로 최초 1회만 사용자가 직접 한다. 매번 실행할 때는 `conda-hook.ps1` 로드만 한다.
3. **MUST** 가상환경 이름은 `venv`로 고정한다. `conda env list` 결과에 `venv`가 없으면 새로 만들지 말고 멈춘 뒤 사용자에게 알린다.
4. **MUST** 활성화 확인: `python -c "import sys; print(sys.prefix)"` 결과 경로에 `envs\venv`가 들어 있어야 다음 단계로 간다. 없으면 base 환경에 패키지가 설치되지 않도록 즉시 멈춘다.
5. **MUST** `pip install -r requirements.txt`는 아래 경우에만 실행한다.
   - 처음 실행할 때
   - `requirements.txt`가 마지막 실행 이후 바뀌었을 때 (`git diff --name-only HEAD@{1} -- requirements.txt`에 나오거나 작업 중 수정함)
   - 서버 기동 시 `ModuleNotFoundError`가 났을 때
6. **MUST** 서버를 띄우기 전에 8080 포트 사용 여부를 확인한다. 이미 사용 중이면 해당 프로세스를 임의로 종료하지 말고, 프로세스 이름과 PID를 보고한 뒤 사용자 지시를 기다린다.
7. **MUST** 호스트는 `127.0.0.1`, 포트는 `8080`으로 고정한다. `0.0.0.0` 바인딩은 사용자가 명시적으로 요청했을 때만 쓴다.
8. **MUST** uvicorn은 계속 떠 있는 프로세스이므로 **백그라운드로 실행**하고, 기동 후 헬스 체크로 성공을 확인한다. 응답이 없으면 로그의 마지막 30줄을 보고한다.
9. **MUST** 실행 결과는 3줄로 보고한다: 사용한 환경 경로 / 서버 주소(`http://127.0.0.1:8080/docs`) / 패키지 설치 여부.

## 실행 순서

1. 폴더 이동과 conda 로드
   ```powershell
   cd backend
   & "$(conda info --base)\shell\condabin\conda-hook.ps1"
   conda activate venv
   conda env list
   python -c "import sys; print(sys.prefix)"
   ```
2. 패키지 설치 (필수 규칙 5번에 해당할 때만)
   ```powershell
   python -m pip install -r requirements.txt
   ```
3. 포트 확인
   ```powershell
   Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue |
     Select-Object LocalPort, OwningProcess, @{n="Name";e={(Get-Process -Id $_.OwningProcess).ProcessName}}
   ```
   결과가 비어 있어야 다음 단계로 간다.
4. 서버 기동 (백그라운드)
   ```powershell
   python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload
   ```
5. 헬스 체크 (기동 후 3~5초 대기)
   ```powershell
   Invoke-WebRequest -Uri http://127.0.0.1:8080/docs -UseBasicParsing | Select-Object StatusCode
   ```
   `200`이면 성공.