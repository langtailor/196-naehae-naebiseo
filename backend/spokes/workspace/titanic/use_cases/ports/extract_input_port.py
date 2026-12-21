from abc import ABC, abstractmethod
from typing import Union

from ..data_objects.titanic_input_data import PreprocessingRules, TrainPageInputData
from ..data_objects.titanic_output_data import ColumnDiagnosis, PreprocessingResult
from ...domain.entities.processing_model import TrainPage
from .extract_output_port import ExtractOutputPort, PageResult, SummaryResult


class ExtractInputPort(ABC):
    """HTTP와 허브는 입력 포트에 의존하고, 실제 조회는 ExtractInteractor가 담당한다."""

    @abstractmethod
    def get_summary(self, output: ExtractOutputPort[SummaryResult, PageResult]) -> SummaryResult:
        ...

    @abstractmethod
    def search_train(
        self, request: TrainPageInputData, output: ExtractOutputPort[SummaryResult, PageResult]
    ) -> PageResult:
        ...

    # 아래 메서드는 기존 학습·전처리 코드가 Presenter 없이 직접 호출할 수 있다.
    @abstractmethod
    def extract_train_data(self) -> dict[str, Union[int, float]]:
        '''학습·테스트 건수와 학습 데이터 생존 통계를 반환한다.'''

    @abstractmethod
    def extract_test_data(self) -> dict[str, Union[int, float]]:
        '''테스트 데이터 건수를 반환한다.'''

    @abstractmethod
    def get_train_passengers(self) -> list[dict[str, Union[int, float, str, bool, None]]]:
        ...

    @abstractmethod
    def train_page(self, column: str, query: str, missing: bool, page: int) -> TrainPage:
        ...

    @abstractmethod
    def diagnose(self) -> list[ColumnDiagnosis]:
        ...

    @abstractmethod
    def preprocess(self, rules: PreprocessingRules) -> PreprocessingResult:
        ...
