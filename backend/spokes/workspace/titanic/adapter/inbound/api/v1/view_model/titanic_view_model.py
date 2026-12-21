"""HTTP 응답 계약. 기존 응답 모델은 필드와 OpenAPI 이름을 유지한다."""

from typing import Literal, Optional

from pydantic import BaseModel

from ......domain.entities.processing_model import PredictResponse, Scale, StrategyScore, TrainPage
from ..schema.preprocessing_rules import PreprocessingRules

__all__ = [
    "TrainSummaryViewModel", "TrainPage", "ColumnDiagnosis", "LearningResult",
    "PreprocessingResult", "PredictResponse",
]


class TrainSummaryViewModel(BaseModel):
    count: int
    test_count: int
    survivor_count: int
    survival_rate: float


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
