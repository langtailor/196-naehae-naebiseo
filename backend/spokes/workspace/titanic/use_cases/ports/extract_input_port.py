from abc import ABC, abstractmethod

from typing import Union

from ..data_objects.processing import ColumnDiagnosis, PreprocessingResult, PreprocessingRules
from ...domain.entities.processing_model import TrainPage


class ExtractInputPort(ABC):

    @abstractmethod
    def extract_train_data(self) -> dict[str, Union[int, float]]:
        '''DB에서 train set 만 가져오는 메소드'''

    @abstractmethod
    def extract_test_data(self) -> dict[str, Union[int, float]]:
        '''DB에서 test set 만 가져오는 메소드'''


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
