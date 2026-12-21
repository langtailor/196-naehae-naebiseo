import csv
from pathlib import Path

from ....domain.entities.titanic_entity import PassengerEntity
from ....use_cases.ports.passenger_repository import DataSourceError
from ..mappers.passenger_mapper import passenger_from_row


class CsvPassengerRepository:
    def __init__(self, directory: Path = Path(__file__).resolve().parents[3] / "data" / "raw"):
        self.directory = directory

    def _read(self, filename: str) -> list[dict[str, str]]:
        try:
            with (self.directory / filename).open(encoding="utf-8-sig", newline="") as source:
                rows = list(csv.DictReader(source))
        except (OSError, UnicodeDecodeError, csv.Error) as error:
            raise DataSourceError(f"Cannot read {filename}") from error
        columns = ["PassengerId", "Pclass", "Name", "Sex", "Age", "SibSp", "Parch",
                   "Ticket", "Fare", "Cabin", "Embarked"]
        if filename == "train.csv":
            columns.insert(1, "Survived")
        if not rows or list(rows[0]) != columns:
            raise DataSourceError(f"Unexpected columns in {filename}")
        if any(None in row or None in row.values() for row in rows):
            raise DataSourceError(f"Malformed row in {filename}")
        return rows

    def _load(self, filename: str) -> tuple[list[dict[str, str]], list[PassengerEntity]]:
        rows = self._read(filename)
        passengers = []
        for row in rows:
            try:
                passenger = passenger_from_row(row)
                if filename == "train.csv" and passenger.survival.is_unknown:
                    raise ValueError("Missing training label")
            except ValueError as error:
                raise DataSourceError(f"Invalid {filename} row {row['PassengerId']}") from error
            passengers.append(passenger)
        return rows, passengers

    def train_rows(self) -> list[dict[str, str]]:
        return self._load("train.csv")[0]

    def train_passengers(self) -> list[PassengerEntity]:
        return self._load("train.csv")[1]

    def test_passengers(self) -> list[PassengerEntity]:
        return self._load("test.csv")[1]

    def save_submission(self, path: Path, rows: list[dict[str, int]]) -> None:
        with path.open("w", encoding="utf-8", newline="") as file:
            writer = csv.DictWriter(file, fieldnames=["PassengerId", "Survived"])
            writer.writeheader()
            writer.writerows(rows)
