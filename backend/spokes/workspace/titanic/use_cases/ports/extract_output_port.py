from abc import ABC, abstractmethod
from typing import Generic, TypeVar

from ...domain.entities.processing_model import TrainPage
from ..data_objects.titanic_output_data import TrainSummaryOutputData

SummaryResult = TypeVar("SummaryResult")
PageResult = TypeVar("PageResult")


class ExtractOutputPort(ABC, Generic[SummaryResult, PageResult]):
    """조회 결과를 각 채널의 응답으로 바꾸는 계약. 구현은 inbound에 둔다.

    Presenter가 결과를 즉시 반환하므로 동시 요청 간에 응답 상태를 공유하지 않는다.
    """

    @abstractmethod
    def present_summary(self, data: TrainSummaryOutputData) -> SummaryResult:
        ...

    @abstractmethod
    def present_page(self, data: TrainPage) -> PageResult:
        ...
