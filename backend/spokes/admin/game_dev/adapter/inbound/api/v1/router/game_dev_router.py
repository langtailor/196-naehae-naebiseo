from fastapi import APIRouter, Depends, HTTPException

from backend.shared.auth.login.adapter.inbound.api.v1.router.login_router import me as require_admin
from backend.spokes.admin.game_dev.adapter.outbound.repositories.game_dev_repository import (
    GameDevRepositoryConfigError,
    GameDevRepositoryError,
)
from backend.spokes.admin.game_dev.use_cases.dtos.prompt_dto import PromptDto, PromptRequest
from backend.spokes.admin.game_dev.use_cases.interactors.game_dev_service import GameDevService

router = APIRouter(prefix="/admin/game-dev", tags=["game-dev"], dependencies=[Depends(require_admin)])
game_dev_service = GameDevService()

PROMPT_NOT_FOUND = "프롬프트를 찾을 수 없습니다."


def repository_http_error(error: Exception) -> HTTPException:
    status_code = 503 if isinstance(error, GameDevRepositoryConfigError) else 502
    return HTTPException(status_code=status_code, detail=str(error))


@router.get("/prompts")
def list_prompts() -> list[PromptDto]:
    try:
        return game_dev_service.list_prompts()
    except (GameDevRepositoryConfigError, GameDevRepositoryError) as error:
        raise repository_http_error(error) from error


@router.post("/prompts", status_code=201)
def create_prompt(data: PromptRequest) -> PromptDto:
    try:
        return game_dev_service.create_prompt(data)
    except (GameDevRepositoryConfigError, GameDevRepositoryError) as error:
        raise repository_http_error(error) from error


@router.put("/prompts/{prompt_id}")
def update_prompt(prompt_id: int, data: PromptRequest) -> PromptDto:
    try:
        prompt = game_dev_service.update_prompt(prompt_id, data)
    except (GameDevRepositoryConfigError, GameDevRepositoryError) as error:
        raise repository_http_error(error) from error
    if prompt is None:
        raise HTTPException(status_code=404, detail=PROMPT_NOT_FOUND)
    return prompt


@router.delete("/prompts/{prompt_id}")
def delete_prompt(prompt_id: int) -> PromptDto:
    try:
        prompt = game_dev_service.delete_prompt(prompt_id)
    except (GameDevRepositoryConfigError, GameDevRepositoryError) as error:
        raise repository_http_error(error) from error
    if prompt is None:
        raise HTTPException(status_code=404, detail=PROMPT_NOT_FOUND)
    return prompt
