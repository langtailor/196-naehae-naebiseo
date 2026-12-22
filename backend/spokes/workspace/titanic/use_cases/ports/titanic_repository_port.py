from abc import ABC, abstractmethod

from ...domain.entities.titanic_entity import PassengerEntity


class TitanicRepositoryPort(ABC):
    """CSV 학습·제출 포트와 독립적인 승객 저장소."""

    @abstractmethod
    async def save_all(self, passengers: list[PassengerEntity]) -> None:
        """신규 승객을 일괄 추가한다. 중복 ID가 있으면 전체 요청을 취소한다."""

    @abstractmethod
    async def find_all(self) -> list[PassengerEntity]:
        """승객 번호 오름차순으로 반환한다."""
