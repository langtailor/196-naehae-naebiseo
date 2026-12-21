from ......use_cases.data_objects import titanic_output_data as dto
from ......use_cases.ports.extract_output_port import ExtractOutputPort
from ..view_model.titanic_view_model import (
    ColumnDiagnosis, LearningResult, PreprocessingResult, TrainPage, TrainSummaryViewModel,
)


class TitanicPresenter(ExtractOutputPort[TrainSummaryViewModel, TrainPage]):
    """HTTP 응답만 구성한다. 검색과 생존율 계산은 인터랙터가 담당한다."""

    def present_summary(self, data: dto.TrainSummaryOutputData) -> TrainSummaryViewModel:
        return TrainSummaryViewModel.model_validate(data, from_attributes=True)

    def present_page(self, data: TrainPage) -> TrainPage:
        # 이미 프런트엔드 계약과 일치하는 페이지는 행을 복사하지 않는다.
        return data

    def present_diagnosis(self, data: list[dto.ColumnDiagnosis]) -> list[ColumnDiagnosis]:
        return [ColumnDiagnosis.model_validate(item, from_attributes=True) for item in data]

    def present_learning(self, data: dto.LearningResult) -> LearningResult:
        return LearningResult.model_validate(data, from_attributes=True)

    def present_preprocessing(self, data: dto.PreprocessingResult) -> PreprocessingResult:
        return PreprocessingResult.model_validate(data, from_attributes=True)
