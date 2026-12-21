from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

from backend.spokes.titanic.domain.entities.processing_model import Scale, StrategyScore


class LearningResult(BaseModel):
    baseline_accuracy: float
    scores: list[StrategyScore]
    
    
class ColumnDiagnosis(BaseModel):
    column: str
    measurement_scale: Scale
    data_type: Literal["integer", "decimal", "text"]
    missing_count: int
    missing_percent: float
    outlier_count: Optional[int] = None
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None

class PreprocessingRules(BaseModel):
    model_config = ConfigDict(extra="forbid")
    Age: Literal["keep", "median"] = "keep"
    pclass_scale: Literal["ordinal", "nominal"] = "ordinal"
    excluded_columns: list[str] = Field(default_factory=list)
    # Keep accepting requests from the original Cabin dropdown.
    Cabin: Literal["keep", "exclude"] = "keep"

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
