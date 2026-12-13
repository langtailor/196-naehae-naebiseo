from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict


class PreprocessingRules(BaseModel):
    model_config = ConfigDict(extra="forbid")
    Age: Literal["keep", "median"] = "keep"
    Cabin: Literal["keep", "exclude"] = "keep"


class ColumnDiagnosis(BaseModel):
    column: str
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
    excluded_columns: list[str]
    before_count: int
    after_count: int
    filled_count: int
    changed_ids: list[str]
    age_median: Optional[float]
