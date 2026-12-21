from pydantic import BaseModel, Field

from ......domain.entities.processing_model import PredictRequest
from ......use_cases.data_objects.processing import PreprocessingRules
from ......use_cases.data_objects.titanic_input_data import TrainPageInputData
# 기존 schema 경로에서 응답 모델을 가져오는 코드와 호환한다.
from ..view_model.titanic_view_model import ColumnDiagnosis, LearningResult, PreprocessingResult

__all__ = [
    "TrainPageRequest", "PredictRequest", "PreprocessingRules",
    "ColumnDiagnosis", "LearningResult", "PreprocessingResult",
]


class TrainPageRequest(BaseModel):
    column: str = ""
    query: str = ""
    missing: bool = False
    page: int = Field(default=1, ge=1)

    def to_input(self) -> TrainPageInputData:
        return TrainPageInputData(**self.model_dump())
