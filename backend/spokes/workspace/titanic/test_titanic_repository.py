import asyncio
from dataclasses import asdict

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from backend.spokes.workspace.titanic.adapter.outbound.mappers.titanic_passenger_mapper import (
    to_entity, to_orm,
)
from backend.spokes.workspace.titanic.adapter.outbound.orm.titanic_passenger_orm import Base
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


def test_sql_repository():
    pytest.importorskip("aiosqlite")

    async def run():
        engine = create_async_engine("sqlite+aiosqlite:///:memory:")
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            async with AsyncSession(engine) as session:
                await check_repository(SupabaseTitanicRepository(session), IntegrityError)
        finally:
            await engine.dispose()

    asyncio.run(run())
