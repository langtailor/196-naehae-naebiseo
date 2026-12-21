

from abc import ABC, abstractmethod

from backend.spokes.titanic.domain.entities.processing_model import PredictRequest, PredictResponse


class PredictUseCase(ABC):
    
    @abstractmethod
    def predict(self, request: PredictRequest) -> PredictResponse:
        """Predicts survival for a single passenger."""
        
    @abstractmethod   
    def encode_passenger(passenger: PredictRequest) -> dict[str, int]:
        """Encodes a passenger's features into a dictionary of integers."""
        ... 
        
    @abstractmethod
    def _trained_estimator(self):
        """Trains the model on the full training set and returns the trained estimator."""
        ...
