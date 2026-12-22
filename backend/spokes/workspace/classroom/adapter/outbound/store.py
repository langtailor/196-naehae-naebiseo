import os

from fastapi import HTTPException
from httpx import HTTPError
from postgrest.exceptions import APIError
from supabase import create_client


class ClassroomStore:
    """서비스 키는 FastAPI에서만 사용한다. 실제 데이터는 Supabase에 저장한다."""

    def __init__(self):
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_SECRET_KEY")
        if not url or not key:
            raise HTTPException(503, "강의실 DB 연결 설정을 확인해 주세요.")
        if key.startswith("sb_publishable_"):
            raise HTTPException(503, "강의실 서버에 Supabase 비밀 키 설정이 필요합니다.")
        self.client = create_client(url, key)

    def rpc(self, name, **params):
        try:
            return self.client.rpc(name, params).execute().data
        except (HTTPError, APIError) as exc:
            raise HTTPException(503, "강의실 DB 연결 및 권한을 확인해 주세요.") from exc

    def read(self, scope, email=None):
        return self.rpc("classroom_read", p_scope=scope, p_email=email)

    def write(self, scope, snapshot, **changes):
        return self.rpc("classroom_write", p_scope=scope, p_revision=snapshot["revision"],
                        p_body=snapshot["body"], **changes)
