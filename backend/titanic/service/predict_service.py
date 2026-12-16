import pandas as pd

from ..model.processing_model import PredictRequest, PredictResponse
from ..model.titanic_model import TitanicModel
from ..strategy.svm_strategy import SVMStrategy
from .titanic_service import TitanicService


class PredictService:
    """Predict survival for a passenger entered on the screen (gender, age, pclass)."""

    def __init__(self):
        self.strategy = SVMStrategy()
        self.estimator = None

    def predict(self, passenger: PredictRequest) -> PredictResponse:
        features = pd.DataFrame(
            [self.encode_passenger(passenger)],
            columns=TitanicService.FEATURE_COLUMNS,
        )
        survived = int(self._trained_estimator().predict(features)[0])
        return PredictResponse(survived=survived == 1, strategy=self.strategy.name)

    @staticmethod
    def encode_passenger(passenger: PredictRequest) -> dict[str, int]:
        # Only gender, age and pclass are entered; the other features are estimated.
        # Title: from gender and age. FareBand: same tier as pclass. Embarked: mode S.
        if passenger.gender == "male":
            title = "Master" if passenger.age < 13 else "Mr"
        else:
            title = "Miss" if passenger.age < 18 else "Mrs"

        features = TitanicModel(
            passenger_id=0,
            survived=None,
            pclass=passenger.pclass,
            name=f"Passenger, {title}. Guest",
            gender=passenger.gender,
            age=passenger.age,
            sib_sp="0",
            parch="0",
            ticket="",
            fare=None,
            cabin="",
            embarked="S",
        ).to_features()
        features["FareBand"] = passenger.pclass
        return features

    def _trained_estimator(self):
        # Train once on the full train set and reuse it for later requests.
        if self.estimator is None:
            service = TitanicService()
            service.preprocess()
            service.modeling(self.strategy)
            service.postprocessing()
            self.estimator = service.estimator
        return self.estimator
