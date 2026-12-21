import pandas as pd

from backend.spokes.titanic.app.ports.input.predict_use_case import PredictUseCase
from backend.spokes.titanic.app.services.titanic_service import TitanicService
from backend.spokes.titanic.app.use_cases.titanic_interactor import TitanicInteractor
from backend.spokes.titanic.domain.strategies.svm_strategy import SVMStrategy

from ...domain.entities.processing_model import PredictRequest, PredictResponse
from ...domain.entities.titanic_model import TitanicModel



class PredictInteractor(PredictUseCase):
    """Predict survival for a passenger entered on the screen (gender, age, pclass)."""

    def __init__(self):
        self.strategy = SVMStrategy()
        self.estimator = None

    def predict(self, passenger: PredictRequest) -> PredictResponse:
        features = pd.DataFrame(
            [self.encode_passenger(passenger)],
            columns=TitanicInteractor.FEATURE_COLUMNS,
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
            interactor = TitanicInteractor()
            interactor.preprocess()
            interactor.modeling(self.strategy)
            interactor.postprocessing()
            self.estimator = interactor.estimator
        return self.estimator
