from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from ..constants.measurement_scale import Scale as Scale


class TrainPage(BaseModel):
    rows: list[dict[str, str]]
    total: int
    page: int
    page_size: int


class StrategyScore(BaseModel):
    strategy: str
    accuracy: float
    baseline_diff: float


class PredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    gender: Literal["female", "male"]
    age: float = Field(ge=0, le=120)
    pclass: Literal[1, 2, 3]


class PredictResponse(BaseModel):
    survived: bool
    strategy: str
