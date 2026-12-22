import pandas as pd

from ...domain.entities.processing_model import PredictRequest, PredictResponse
from ...domain.services.feature_encoder import FeatureEncoder
from ...domain.strategies.svm_strategy import SVMStrategy
from ...domain.value_objects.age_value_object import Age
from ...domain.value_objects.booking_value_object import PClass, PClassType
from ...domain.value_objects.embarked_value_object import Embarked, EmbarkedType
from ...domain.value_objects.social_value_object import Gender, SocialStatus, Title, TitleType
from ..ports.passenger_repository import PassengerRepository
from ..ports.predict_input_port import PredictInputPort
from .titanic_interactor import TitanicInteractor


class PredictInteractor(PredictInputPort):
    def __init__(self, repository: PassengerRepository):
        self.repository = repository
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
        # 단건 입력에는 승객 ID와 승차권이 없다. 호칭·운임 구간·승선항만 추정한다.
        gender = Gender.from_raw(passenger.gender)
        age = Age(passenger.age)
        if gender.is_male():
            title = TitleType.MASTER if passenger.age < 13 else TitleType.MR
        else:
            title = TitleType.MISS if age.is_minor else TitleType.MRS
        return FeatureEncoder.encode_profile(
            pclass=PClass(PClassType(passenger.pclass)),
            social=SocialStatus(gender, Title(title)),
            age=age,
            fare_band=passenger.pclass,
            embarked=Embarked(EmbarkedType.SOUTHAMPTON),
        )

    def _trained_estimator(self):
        # Train once on the full train set and reuse it for later requests.
        if self.estimator is None:
            interactor = TitanicInteractor(self.repository)
            interactor.preprocess()
            interactor.modeling(self.strategy)
            interactor.postprocessing()
            self.estimator = interactor.estimator
        return self.estimator
