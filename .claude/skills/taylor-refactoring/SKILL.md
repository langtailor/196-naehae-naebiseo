---
name: taylor-refactoring
description: 기존 백엔드 기능 폴더의 파일을 코드 동작과 내용은 그대로 둔 채 헥사고날 + 클린 + DDD 구조(타이타닉 패턴)로 옮기고 이름을 바꾼다. "/taylor-refactoring backend/spokes/workspace/seoul"처럼 폴더 경로를 받아 실행한다.
argument-hint: <기능 폴더 경로, 예: backend/spokes/workspace/seoul>
---

# taylor-refactoring 재구조화

대상 폴더: `$ARGUMENTS`

목표는 **위치와 파일명만** 클린 아키텍처로 바꾸는 것이다. 코드의 동작, 클래스·함수 본문, 데이터 파일은 그대로 유지한다. 바꿔도 되는 코드는 파일 이동 때문에 깨지는 **import 경로와 파일 경로 참조**뿐이다.

## 절대 규칙

- 파일을 삭제하지 않는다. 모든 파일은 이동 또는 이름 변경만 한다.
- 클래스·함수 본문, 이름, 시그니처, 로직을 바꾸지 않는다. 한 파일에 여러 책임이 섞여 있어도 파일을 쪼개지 않고, 주된 책임의 위치로 옮긴 뒤 보고서에 "분리 후보"로 남긴다.
- 추적 중인 파일은 `git mv`로 옮겨 이력을 보존한다. 추적되지 않은 파일만 `Move-Item`을 쓴다.
- 사용자가 이동 계획을 승인하기 전에는 아무 파일도 옮기지 않는다.
- 커밋과 푸시는 사용자가 요청할 때만 한다.
- `taylor-clean` 스캐폴더(`scripts/scaffold.py`)는 실행하지 않는다. 클래스 골격 파일이 기존 파일과 겹쳐 생기기 때문이다. 필요한 폴더와 빈 `__init__.py`만 직접 만든다.

## 목표 구조 (타이타닉 기준, `<f>` = 대상 폴더명)

| 책임 (파일 내용으로 판단) | 목표 위치 | 파일명 |
|---|---|---|
| FastAPI `APIRouter`·엔드포인트 | `adapter/inbound/api/v1/router/` | `<f>_router.py` 또는 `<주제>_router.py` |
| 요청 검증용 Pydantic 모델 | `adapter/inbound/api/v1/schema/` | `<주제>_schema.py` |
| 응답 모델·화면용 구조 | `adapter/inbound/api/v1/view_model/` | `<주제>_view_model.py` |
| 출력 가공(Presenter) | `adapter/inbound/api/v1/presenter/` | `<주제>_presenter.py` |
| 에이전트 진입점·의도 분류 | `adapter/inbound/agent/` | `<f>_agent_controller.py`, `<f>_agent_presenter.py` |
| Supabase·DB·CSV·외부 API 접근 | `adapter/outbound/repositories/` | `<저장소>_<주제>_repository.py` |
| ORM 모델 | `adapter/outbound/orm/` | `<주제>_orm.py` |
| 행 ↔ 엔티티 변환 | `adapter/outbound/mappers/` | `<주제>_mapper.py` |
| 식별자가 있는 도메인 객체 | `domain/entities/` | `<주제>_entity.py` |
| 값 객체(불변, 식별자 없음) | `domain/vos/` | `<주제>_vo.py` |
| 상수·열거형 | `domain/constants/` | `<주제>.py` |
| 교체 가능한 알고리즘 | `domain/strategies/` | `<주제>_strategy.py` |
| 유스케이스 실행(업무 흐름) | `use_cases/interactors/` | `<주제>_interactor.py` |
| 입력·출력·저장소 추상 포트 | `use_cases/ports/` | `<주제>_input_port.py` 등 |
| 계층 간 전달 데이터 | `use_cases/dtos/` | `<주제>_input_dto.py`, `<주제>_output_dto.py` |
| 여러 유스케이스가 쓰는 보조 로직 | `use_cases/services/` | `<주제>_service.py` 또는 기존 이름 |
| 테스트·제출 스크립트 | `tests/` | `test_<주제>.py` |
| 데이터 파일(csv, xlsx, json, html) | `adapter/outbound/data/` | 파일명 유지 |

- 파일명만 보고 분류하지 않는다. 예를 들어 `*_service.py`가 파일을 읽기만 하면 repository, 업무 흐름을 조합하면 interactor다.
- 기존 이름이 이미 위 규칙에 맞으면 이름은 그대로 두고 위치만 옮긴다.
- 분류가 애매한 파일은 추측하지 않고 계획표에 "확인 필요"로 표시해 사용자에게 묻는다.

## 절차

1. **확인**: 인자가 없거나 폴더가 없으면 묻고 멈춘다. `git status --short <대상>`에 커밋되지 않은 변경이 있으면 알리고 계속할지 묻는다.
2. **기준선 기록**: 이동 전에 아래를 실행해 결과를 저장한다.
   - `python -m compileall -q <대상>`
   - 대상 안 모든 모듈 import 시도 (`pkgutil.walk_packages`로 모듈 목록을 만들고 하나씩 `importlib.import_module`)
   - 대상 안 `test_*.py`가 있으면 `python -m pytest <대상> -q`
   - 이미 실패하던 항목은 "기존 실패"로 기록해 두고 이후 비교에 쓴다.
3. **분석**: 대상 안 파일을 모두 읽는다(`__pycache__` 제외). 각 파일의 책임, 다른 파일이 그 파일을 import하는 위치(`backend/main.py`, 다른 spokes 포함 전체 검색), `Path(__file__)` 기반 경로 참조를 조사한다.
4. **계획 제시 후 멈춤**: 아래 표를 사용자에게 보여 주고 승인을 받는다.

   | 기존 경로 | 새 경로 | 판단 근거 | 영향받는 import·경로 참조 |
   |---|---|---|---|

   분리 후보와 확인 필요 항목을 표 아래에 따로 적는다.
5. **이동**: 승인된 계획대로 폴더를 만들고, 새로 생긴 모든 폴더에 빈 `__init__.py`를 만든 뒤 `git mv`로 옮긴다. 이동으로 비게 된 기존 폴더에 `__init__.py`만 남으면 그 `__init__.py`도 `git mv`로 옮기거나 사용자에게 처리 방법을 묻는다. 임의로 삭제하지 않는다.
6. **참조 수정**: 옮긴 파일의 import와 이 파일을 import하던 모든 곳을 새 경로로 고친다. 기존 파일이 상대 import를 쓰면 상대 import로, 절대 import를 쓰면 절대 import로 유지한다. `Path(__file__).parent...`로 데이터·`.env`·출력 폴더를 찾던 코드는 같은 실제 경로를 가리키도록 `parent` 단계 수만 조정한다.
7. **검증**: 2단계 명령을 다시 실행해 기준선과 비교한다. 추가로 다음을 확인한다.
   - 기존 모듈 경로 문자열(예: `seoul.controller.`, `..service.`)이 프로젝트 전체에서 0건인지 검색한다.
   - 조정한 `Path(__file__)` 참조마다 실제 파일·폴더가 존재하는지 확인한다.
   - `backend/main.py`를 import해 라우터 등록이 깨지지 않았는지 확인한다.
   - `git status`에서 삭제(D) 없이 이름 변경(R)과 추가(A)만 있는지 확인한다.
8. **보고**: 이동 목록, 수정한 import·경로 수, 기준선 대비 검증 결과, 분리 후보, 검증하지 못한 항목과 사유를 보고한다. 새로 생긴 실패가 있으면 import·경로 수정으로만 고치고, 그래도 안 되면 코드를 바꾸지 말고 사용자에게 알린다.

## 참고

- 기준 패턴: `backend/spokes/workspace/titanic/`
- `.claude/hooks/naming_convention.py --watch`가 실행 중이면 이동한 빈 `.py` 파일에 클래스 골격이 자동으로 채워질 수 있다. 이동 전 빈 파일 목록을 확인하고, 내용이 바뀌었으면 보고한다.
