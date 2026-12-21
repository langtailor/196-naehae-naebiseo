from pathlib import Path
from typing import Protocol

from ...domain.entities.titanic_entity import PassengerEntity


class DataSourceError(Exception):
    """The passenger data source is missing, unreadable or malformed."""


class PassengerRepository(Protocol):
    def train_rows(self) -> list[dict[str, str]]: ...
    def train_passengers(self) -> list[PassengerEntity]: ...
    def test_passengers(self) -> list[PassengerEntity]: ...
    def save_submission(self, path: Path, rows: list[dict[str, int]]) -> None: ...
