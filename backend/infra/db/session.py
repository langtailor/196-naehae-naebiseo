from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from sqlalchemy.ext.asyncio import AsyncSession

from .engine import get_engine


@asynccontextmanager
async def session_scope() -> AsyncIterator[AsyncSession]:
    """세션은 호출마다 분리한다. 커밋은 저장소가 담당하고 미완료 거래는 종료 시 취소된다."""
    async with AsyncSession(get_engine(), expire_on_commit=False) as session:
        yield session


async def get_session() -> AsyncIterator[AsyncSession]:
    """FastAPI에서 Depends(get_session)으로 주입할 요청 단위 세션."""
    async with session_scope() as session:
        yield session
