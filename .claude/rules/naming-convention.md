# Naming Convention

*_controller.py 는 제외한 나머지 파일은 스네이크바 파일명을 파스칼 표기법으로 클래스명을 주고 , 디폴트로 __init__ 을 pass 로 만든다. 추가 코딩은 내가 승인할때만 진행한다. 이 작업은 파일을 만들고 엔터를 누르면 파일생성과 동시에 일어난다

## 확정된 결정 (다시 묻지 않고 그대로 적용)

아래 항목은 사용자가 권장안(Recommended)으로 승인했다. 같은 상황에서 다시 질문하지 않고 바로 적용한다.

1. **트리거**: Claude Code PostToolUse 훅과 IDE 감시 스크립트를 모두 쓴다.
   - 훅: `.claude/settings.json`의 `Write` → `.claude/hooks/naming_convention.py`
   - IDE 감시: `python .claude\hooks\naming_convention.py --watch`
2. **적용 범위**: `backend/` 아래 `.py` 파일 중 내용이 빈 새 파일에만 적용한다. 내용이 있는 파일은 건드리지 않는다.
3. **제외 대상**: `*_controller.py`(언더스코어), `__init__.py`, `venv`·`.venv`·`__pycache__`·`node_modules`·`.git` 폴더.
4. **기존 빈 파일**: 규칙이 생기기 전에 만든 빈 `.py` 파일을 발견하면 같은 골격을 바로 적용한다.
5. **패키지 `__init__.py`**: 새 폴더에 `.py` 파일을 만들었는데 `__init__.py`가 없으면 기존 모듈과 같이 빈 `__init__.py`를 추가한다.