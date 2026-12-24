import os

from httpx import HTTPError
from postgrest.exceptions import APIError
from supabase import create_client

PROMPT_TABLE = "game_dev_prompts"
PROMPT_COLUMNS = "id,title,content,created_at,updated_at"


class GameDevRepositoryConfigError(Exception):
    pass


class GameDevRepositoryError(Exception):
    pass


class GameDevRepository:

    def __init__(self):
        pass

    def _table(self):
        # game_dev_prompts 테이블은 RLS 정책이 없으므로 서버 전용 키(service role)로만 접근할 수 있다.
        supabase_url = (os.getenv("SUPABASE_URL") or "").strip()
        secret_key = (os.getenv("SUPABASE_SECRET_KEY") or "").strip()
        if not supabase_url or not secret_key:
            raise GameDevRepositoryConfigError("Supabase 서버 전용 키(SUPABASE_SECRET_KEY)가 설정되지 않았습니다.")
        return create_client(supabase_url, secret_key).table(PROMPT_TABLE)

    def find_prompts(self) -> list[dict]:
        table = self._table()
        try:
            response = table.select(PROMPT_COLUMNS).order("updated_at", desc=True).execute()
        except (APIError, HTTPError) as error:
            raise GameDevRepositoryError("프롬프트 목록을 불러오지 못했습니다.") from error
        return list(response.data or [])

    def insert_prompt(self, values: dict) -> dict:
        table = self._table()
        try:
            response = table.insert(values).execute()
        except (APIError, HTTPError) as error:
            raise GameDevRepositoryError("프롬프트를 저장하지 못했습니다.") from error
        if not response.data:
            raise GameDevRepositoryError("프롬프트를 저장하지 못했습니다.")
        return response.data[0]

    def update_prompt(self, prompt_id: int, values: dict) -> dict | None:
        table = self._table()
        try:
            response = table.update(values).eq("id", prompt_id).execute()
        except (APIError, HTTPError) as error:
            raise GameDevRepositoryError("프롬프트를 수정하지 못했습니다.") from error
        return response.data[0] if response.data else None

    def delete_prompt(self, prompt_id: int) -> dict | None:
        table = self._table()
        try:
            response = table.delete().eq("id", prompt_id).execute()
        except (APIError, HTTPError) as error:
            raise GameDevRepositoryError("프롬프트를 삭제하지 못했습니다.") from error
        return response.data[0] if response.data else None
