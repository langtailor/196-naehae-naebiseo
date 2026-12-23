import os

from httpx import HTTPError
from postgrest.exceptions import APIError
from supabase import create_client

# password_hash 등 민감한 컬럼은 조회하지 않는다.
USER_COLUMNS = "id,name,email,team,role,created_at,last_login_at"


class AdminRepositoryConfigError(Exception):
    pass


class AdminRepositoryError(Exception):
    pass


class AdminRepository:

    def __init__(self):
        pass

    def find_users(self) -> list[dict]:
        # users 테이블은 RLS 정책이 없으므로 서버 전용 키(service role)로만 읽을 수 있다.
        supabase_url = (os.getenv("SUPABASE_URL") or "").strip()
        secret_key = (os.getenv("SUPABASE_SECRET_KEY") or "").strip()
        if not supabase_url or not secret_key:
            raise AdminRepositoryConfigError("Supabase 서버 전용 키(SUPABASE_SECRET_KEY)가 설정되지 않았습니다.")
        try:
            response = create_client(supabase_url, secret_key).table("users").select(USER_COLUMNS).order("id").execute()
        except (APIError, HTTPError) as error:
            raise AdminRepositoryError("회원 목록을 불러오지 못했습니다.") from error
        return list(response.data or [])
