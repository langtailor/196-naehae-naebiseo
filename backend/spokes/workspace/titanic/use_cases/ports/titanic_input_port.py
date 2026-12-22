from abc import ABC, abstractmethod
from pathlib import Path

from ..data_objects.titanic_output_data import LearningResult
from ...domain.strategies.learning_stragtegy import LearningStrategy


class TitanicInputPort(ABC):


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
