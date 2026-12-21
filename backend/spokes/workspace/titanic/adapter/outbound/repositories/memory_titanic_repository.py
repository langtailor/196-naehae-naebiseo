from ....domain.entities.titanic_entity import PassengerEntity
from ....use_cases.repositories.titanic_repository import TitanicRepository


class MemoryTitanicRepository(TitanicRepository):
    def __init__(self) -> None:
        self._passengers: dict[int, PassengerEntity] = {}

    async def save_all(self, passengers: list[PassengerEntity]) -> None:
        batch = {p.passenger_id: p for p in passengers}
        if len(batch) != len(passengers) or self._passengers.keys() & batch.keys():
            raise ValueError("승객 번호가 중복되었습니다.")
        self._passengers.update(batch)

    async def find_all(self) -> list[PassengerEntity]:
        return [self._passengers[key] for key in sorted(self._passengers)]
