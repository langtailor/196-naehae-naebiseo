
from abc import ABC, abstractmethod

from typing import Union

from ....adapter.inbound.api.v1.schema.titanic_schema import ColumnDiagnosis, PreprocessingResult, PreprocessingRules
from ....domain.entities.processing_model import TrainPage


class ExtractUseCase(ABC):
    
    @abstractmethod
    def extract_train_data(self) -> dict[str, Union[int, float]]:
        ...
        
        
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