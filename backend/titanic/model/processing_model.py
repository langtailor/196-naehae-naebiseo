from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


Scale = Literal["nominal", "ordinal", "interval", "ratio"]


class PreprocessingRules(BaseModel):
    model_config = ConfigDict(extra="forbid")
    Age: Literal["keep", "median"] = "keep"
    pclass_scale: Literal["ordinal", "nominal"] = "ordinal"
    excluded_columns: list[str] = Field(default_factory=list)
    # Keep accepting requests from the original Cabin dropdown.
    Cabin: Literal["keep", "exclude"] = "keep"


class ColumnDiagnosis(BaseModel):
    column: str
    measurement_scale: Scale
    data_type: Literal["integer", "decimal", "text"]
    missing_count: int
    missing_percent: float
    outlier_count: Optional[int] = None
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None


class TrainPage(BaseModel):
    rows: list[dict[str, str]]
    total: int
    page: int
    page_size: int


class PreprocessingResult(BaseModel):
    rules: PreprocessingRules
    rows: list[dict[str, str]]
    feature_columns: list[str]
    feature_scales: dict[str, Scale]
    excluded_columns: list[str]
    before_count: int
    after_count: int
    filled_count: int
    changed_indices: list[int]
    changed_ids: list[str]
    age_median: Optional[float]


class StrategyScore(BaseModel):
    strategy: str
    accuracy: float
    baseline_diff: float


class LearningResult(BaseModel):
    baseline_accuracy: float
    scores: list[StrategyScore]


class PredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    gender: Literal["female", "male"]
    age: float = Field(ge=0, le=120)
    pclass: Literal[1, 2, 3]


class PredictResponse(BaseModel):
    survived: bool
    strategy: str
