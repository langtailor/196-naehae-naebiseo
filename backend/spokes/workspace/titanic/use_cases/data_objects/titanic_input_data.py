from dataclasses import dataclass, field
from typing import Literal


@dataclass(frozen=True)
class GetByIdInputData:
    id: int
    name: str


@dataclass
class PassengerInputData:
    passenger_id: str
    name: str
    gender: str
    age: str
    sib_sp: str
    parch: str
    survived: str


@dataclass
class BookingInputData:
    pclass: str
    ticket: str
    fare: str
    cabin: str
    embarked: str


@dataclass(frozen=True)
class TrainPageInputData:
    """HTTP 쿼리와 허브의 검색 조건을 같은 단위로 전달한다."""

    column: str = ""
    query: str = ""
    missing: bool = False
    page: int = 1

    def __post_init__(self) -> None:
        if self.page < 1:
            raise ValueError("페이지 번호는 1 이상이어야 합니다.")


@dataclass(frozen=True)
class PreprocessingRules:
    Age: Literal["keep", "median"] = "keep"
    pclass_scale: Literal["ordinal", "nominal"] = "ordinal"
    excluded_columns: list[str] = field(default_factory=list)
    Cabin: Literal["keep", "exclude"] = "keep"
