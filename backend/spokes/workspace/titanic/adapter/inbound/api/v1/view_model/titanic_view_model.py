"""HTTP 응답 계약. 기존 응답 모델은 필드와 OpenAPI 이름을 유지한다."""

from pydantic import BaseModel

from ......domain.entities.processing_model import PredictResponse, TrainPage
from ......use_cases.data_objects.processing import ColumnDiagnosis, LearningResult, PreprocessingResult

__all__ = [
    "TrainSummaryViewModel", "TrainPage", "ColumnDiagnosis", "LearningResult",
    "PreprocessingResult", "PredictResponse",
]


class TrainSummaryViewModel(BaseModel):
    count: int
    test_count: int
    survivor_count: int
    survival_rate: float
