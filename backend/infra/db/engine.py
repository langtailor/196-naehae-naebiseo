import os
from functools import cache

from sqlalchemy.engine import make_url
from sqlalchemy.exc import ArgumentError
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine


@cache
def get_engine() -> AsyncEngine:
    """첫 DB 요청에서만 엔진을 생성한다. 환경변수는 앱 진입점에서 로드한다."""
    raw = os.getenv("DATABASE_URL", "").strip()
    if not raw:
        raise RuntimeError("PostgreSQL 연결에 DATABASE_URL 설정이 필요합니다.")
    try:
        url = make_url(raw)
    except (ArgumentError, ValueError):
        raise RuntimeError("DATABASE_URL 형식을 확인하세요.") from None
    if url.drivername not in {"postgres", "postgresql", "postgresql+psycopg"}:
        raise RuntimeError("DATABASE_URL에 PostgreSQL 접속 주소를 사용하세요.")

    # Supabase 트랜잭션 풀러에서는 연결별 prepared statement를 재사용하지 않는다.
    connect_args = {"prepare_threshold": None} if url.port == 6543 else {}
    return create_async_engine(
        url.set(drivername="postgresql+psycopg"),
        pool_pre_ping=True,
        connect_args=connect_args,
        hide_parameters=True,
    )
