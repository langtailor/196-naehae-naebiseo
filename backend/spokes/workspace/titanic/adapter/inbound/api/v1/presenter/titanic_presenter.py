from ......use_cases.data_objects.titanic_output_data import TrainSummaryOutputData
from ......use_cases.ports.extract_output_port import ExtractOutputPort
from ..view_model.titanic_view_model import TrainPage, TrainSummaryViewModel


class TitanicPresenter(ExtractOutputPort[TrainSummaryViewModel, TrainPage]):
    """HTTP 응답만 구성한다. 검색과 생존율 계산은 인터랙터가 담당한다."""

    def present_summary(self, data: TrainSummaryOutputData) -> TrainSummaryViewModel:
        return TrainSummaryViewModel.model_validate(data, from_attributes=True)

    def present_page(self, data: TrainPage) -> TrainPage:
        # 이미 프런트엔드 계약과 일치하는 페이지는 행을 복사하지 않는다.
        return data
