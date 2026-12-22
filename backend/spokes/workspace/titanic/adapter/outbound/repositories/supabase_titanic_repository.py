from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ....domain.entities.titanic_entity import PassengerEntity
from ....use_cases.repositories.titanic_repository import TitanicRepository
from ..mappers.titanic_passenger_mapper import to_entity, to_orm
from ..orm.titanic_passenger_orm import TitanicPassengerOrm


class SupabaseTitanicRepository(TitanicRepository):
    """Supabase PostgreSQL에 연결된 전용 세션을 주입받는다."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def save_all(self, passengers: list[PassengerEntity]) -> None:
        if not passengers:
            return
        try:
            self._session.add_all([to_orm(p) for p in passengers])
            await self._session.commit()
        except Exception:
            await self._session.rollback()
            raise

    async def find_all(self) -> list[PassengerEntity]:
        statement = select(TitanicPassengerOrm).order_by(TitanicPassengerOrm.passenger_id)
        rows = await self._session.scalars(statement)
        return [to_entity(row) for row in rows]
