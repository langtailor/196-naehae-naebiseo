from datetime import datetime, timezone

from backend.spokes.admin.game_dev.adapter.outbound.repositories.game_dev_repository import GameDevRepository
from backend.spokes.admin.game_dev.use_cases.dtos.prompt_dto import PromptDto, PromptRequest


class GameDevService:

    def __init__(self):
        self._repository = GameDevRepository()

    def list_prompts(self) -> list[PromptDto]:
        return [self._to_dto(row) for row in self._repository.find_prompts()]

    def create_prompt(self, request: PromptRequest) -> PromptDto:
        return self._to_dto(self._repository.insert_prompt(request.model_dump()))

    def update_prompt(self, prompt_id: int, request: PromptRequest) -> PromptDto | None:
        values = {**request.model_dump(), "updated_at": datetime.now(timezone.utc).isoformat()}
        row = self._repository.update_prompt(prompt_id, values)
        return self._to_dto(row) if row else None

    def delete_prompt(self, prompt_id: int) -> PromptDto | None:
        row = self._repository.delete_prompt(prompt_id)
        return self._to_dto(row) if row else None

    def _to_dto(self, row: dict) -> PromptDto:
        # 저장소의 원시 행에서 화면에 필요한 필드만 골라 DTO로 바꾼다.
        return PromptDto(
            id=row["id"],
            title=row["title"],
            content=row["content"],
            created_at=row["created_at"],
            updated_at=row["updated_at"],
        )
