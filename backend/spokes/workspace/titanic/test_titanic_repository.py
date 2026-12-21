import asyncio
from dataclasses import asdict

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import create_async_engine

from backend.infra.db import session as db_session
from backend.infra.db.base import Base
from backend.spokes.workspace.titanic.adapter.outbound.mappers.titanic_passenger_mapper import (
    to_entity, to_orm,
)
from backend.spokes.workspace.titanic.adapter.outbound.repositories.csv_passenger_repository import (
    CsvPassengerRepository,
)
from backend.spokes.workspace.titanic.adapter.outbound.repositories.memory_titanic_repository import (
    MemoryTitanicRepository,
)
from backend.spokes.workspace.titanic.adapter.outbound.repositories.supabase_titanic_repository import (
    SupabaseTitanicRepository,
)
from backend.spokes.workspace.titanic.use_cases.repositories.titanic_repository import TitanicRepository


def test_csv_orm_round_trip():
    csv = CsvPassengerRepository()
    for passenger in csv.train_passengers() + csv.test_passengers():
        # 엔티티의 동등성 비교는 ID만 검사하므로 모든 필드를 비교한다.
        assert asdict(to_entity(to_orm(passenger))) == asdict(passenger)


async def check_repository(repo: TitanicRepository, duplicate_error: type[Exception]):
    csv = CsvPassengerRepository()
    first, second, third = csv.train_passengers()[:3]
    unknown = csv.test_passengers()[0]
    await repo.save_all([])
    assert await repo.find_all() == []
    await repo.save_all([unknown, first])
    with pytest.raises(duplicate_error):
        await repo.save_all([second, first])
    with pytest.raises(duplicate_error):
        await repo.save_all([third, third])
    await repo.save_all([second])
    assert [asdict(p) for p in await repo.find_all()] == [
        asdict(p) for p in (first, second, unknown)
    ]


def test_memory_repository():
    asyncio.run(check_repository(MemoryTitanicRepository(), ValueError))


def test_sql_repository(monkeypatch):
    pytest.importorskip("aiosqlite")

    async def run():
        engine = create_async_engine("sqlite+aiosqlite:///:memory:")
        monkeypatch.setattr(db_session, "get_engine", lambda: engine)
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            async with db_session.session_scope() as session:
                await check_repository(SupabaseTitanicRepository(session), IntegrityError)
            async for other in db_session.get_session():
                assert other is not session
                assert len(await SupabaseTitanicRepository(other).find_all()) == 3
        finally:
            await engine.dispose()

    asyncio.run(run())


def test_lazy_postgres_engine(monkeypatch):
    from backend.infra.db.engine import get_engine

    monkeypatch.delenv("DATABASE_URL", raising=False)
    with pytest.raises(RuntimeError, match="DATABASE_URL"):
        get_engine()
    monkeypatch.setenv("DATABASE_URL", "https://example.invalid")
    with pytest.raises(RuntimeError, match="PostgreSQL"):
        get_engine()

    # 엔진 생성만 검증하며 실제 네트워크 연결은 열지 않는다.
    monkeypatch.setenv("DATABASE_URL", "postgresql://localhost:6543/postgres?sslmode=require")
    engine = get_engine()
    try:
        assert get_engine() is engine
        assert engine.url.drivername == "postgresql+psycopg"
        assert engine.url.query["sslmode"] == "require"
        assert engine.dialect.is_async
    finally:
        asyncio.run(engine.dispose())
        get_engine.cache_clear()
