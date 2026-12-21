from abc import ABC, abstractmethod
from typing import Any

from backend.spokes.workspace.titanic.domain.entities.processing_model import PredictRequest, PredictResponse


class IntentInputPort(ABC):

    @abstractmethod
    def analyze_intent(self, question: str) -> dict[str, Any]:
        '''Kiwi 형태소 분석으로 질문 의도를 파악하는 추상 메소드'''
        pass


class PredictInputPort(ABC):
    @abstractmethod
    def predict(self, request: PredictRequest) -> PredictResponse:
        """Predicts survival for a single passenger."""

    @staticmethod
    @abstractmethod
    def encode_passenger(passenger: PredictRequest) -> dict[str, int]:
        """Encodes a passenger's features into a dictionary of integers."""
        ...

    @abstractmethod
    def _trained_estimator(self):
        """Trains the model on the full training set and returns the trained estimator."""
        ...
