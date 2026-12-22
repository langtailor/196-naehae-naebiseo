---
name: taylor-clean
description: 사용자가 미리 만든 백엔드 기능 폴더에 헥사고날 + 클린 + DDD 구조(타이타닉 패턴)의 폴더, __init__.py, 클래스 골격 파일을 생성한다. "/taylor-clean backend/spokes/abc"처럼 대상 경로를 받아 실행한다.
argument-hint: <기능 폴더 경로, 예: backend/spokes/abc>
---

# taylor-clean 스캐폴딩

사용자가 기능 폴더를 직접 만든 뒤 `/taylor-clean <경로>`로 호출한다. 인자로 받은 경로: `$ARGUMENTS`

## 실행

1. 인자가 비어 있으면 대상 경로를 사용자에게 묻고 멈춘다. 폴더를 대신 만들지 않는다.
2. 프로젝트 루트에서 아래 명령을 그대로 실행한다.

   ```
   python .claude/skills/taylor-clean/scripts/scaffold.py --target "$ARGUMENTS"
   ```

3. 출력의 `CREATED`, `SKIPPED` 목록과 마지막 `Done:` 줄을 사용자에게 그대로 보고한다. 종료 코드가 1이면 `ERROR:` 메시지를 전달하고, 스크립트를 수정하거나 파일을 직접 만들어 우회하지 않는다.
4. 생성된 클래스 골격에 코드를 추가하지 않는다. 추가 구현은 사용자가 승인할 때만 진행한다.

## 생성 구조 (`abc` 기준)

모든 폴더에 빈 `__init__.py`를 만든다. 각 모듈은 파일명을 파스칼 표기로 바꾼 클래스와 `__init__` 생성자만 가진다. 예: `abc_input_dto.py` → `class AbcInputDto:`.

```
abc/
  adapter/
    inbound/
      agent/          abc_agent_controller.py, abc_agent_presenter.py
      api/v1/
        router/       abc_router.py
        presenter/    abc_presenter.py
        schema/       abc_schema.py
        view_model/   abc_view_model.py
    outbound/
      mappers/        abc_mapper.py
      orm/            abc_orm.py
      repositories/   abc_repository.py
  domain/
    entities/         abc_entity.py
    vos/              abc_vo.py
    constants/        abc_constants.py
  use_cases/
    ports/            abc_input_port.py, abc_output_port.py, abc_repository_port.py
    interactors/      abc_interactor.py
    dtos/             abc_input_dto.py, abc_output_dto.py
    services/         (__init__.py만)
```

## data·tests 폴더는 필요할 때만

- 스캐폴더는 `tests/`와 `data/`(`adapter/outbound/data/`) 폴더를 만들지 않는다.
- 데이터셋 파일(csv, xlsx, json 등)을 실제로 추가해야 할 때만 `adapter/outbound/data/`를 만든다. 데이터 폴더에는 `__init__.py`를 두지 않는다.
- 작성할 테스트가 실제로 있을 때만 `tests/`와 빈 `__init__.py`를 만든다.
- 사용자가 요청하지 않았는데 빈 `data/`·`tests/` 폴더를 미리 만들지 않는다.

## 규칙

- 대상 폴더는 이미 존재해야 하고, 폴더명은 소문자 snake_case 식별자여야 한다.
- 이미 있는 파일은 내용을 바꾸지 않고 `SKIPPED`로 건너뛴다. 여러 번 실행해도 안전하다.
- 심볼릭 링크, 정션, 프로젝트 밖 경로는 거부한다.
- 경로 대신 폴더 이름만 줄 수 있지만, 프로젝트 안에서 이름이 유일할 때만 허용한다.
