

from abc import ABC, abstractmethod
from zipfile import Path

from backend.spokes.titanic.adapter.inbound.api.v1.schema.titanic_schema import LearningResult
from backend.spokes.titanic.domain.strategies.learning_stragtegy import LearningStrategy


class TitanicUseCase(ABC):
    
    
    @abstractmethod
    def encode_row(row: dict[str, str]) -> dict[str, int]:
        """Encodes a passenger's features into a dictionary of integers."""
        ...
    
    @abstractmethod
    def preprocess(self) -> None:
        """Load CSV files and encode each passenger."""
        ...
        
    @abstractmethod    
    def modeling(self, strategy: LearningStrategy) -> None:
        """Select or replace the learning strategy."""
        ...
        
    @abstractmethod        
    def learning(
            self, strategy: LearningStrategy | None = None
        ) -> dict[str, float]:
        ...
    
    @abstractmethod    
    def evaluate_strategies(self) -> LearningResult:
        ...
    
    @abstractmethod     
    def postprocessing(
            self, strategy: LearningStrategy | None = None
        ) -> list[int]:
        ...
        
    @abstractmethod      
    def submit(
            self, output_path: str | Path | None = None
        ) -> list[dict[str, int]]:
        ...
        
        
    @abstractmethod
    def _require_preprocessed(self) -> None:
        ...