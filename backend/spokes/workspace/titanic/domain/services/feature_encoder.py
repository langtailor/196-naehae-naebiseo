from bisect import bisect_right

from ..entities.titanic_entity import PassengerEntity
from ..value_objects.age_value_object import Age
from ..value_objects.booking_value_object import PClass
from ..value_objects.embarked_value_object import Embarked, EmbarkedType
from ..value_objects.social_value_object import GenderType, SocialStatus, TitleType


class FeatureEncoder:
    """학습과 단건 예측에 공통으로 적용하는 여섯 가지 피처 규칙."""

    COLUMNS = ["Pclass", "Gender", "Title", "AgeGroup", "FareBand", "Embarked"]
    TITLE_CODES = {
        TitleType.UNKNOWN: 0, TitleType.MR: 1, TitleType.MISS: 2, TitleType.MRS: 3,
        TitleType.MASTER: 4, TitleType.CLERGY: 5, TitleType.RARE: 6, TitleType.ROYAL: 7,
    }
    PORT_CODES = {
        EmbarkedType.SOUTHAMPTON: 1, EmbarkedType.CHERBOURG: 2,
        EmbarkedType.QUEENSTOWN: 3, EmbarkedType.UNKNOWN: 1,
    }

    @classmethod
    def encode(cls, passenger: PassengerEntity) -> dict[str, int]:
        fare = passenger.booking.fare.value
        # 학습 운임의 삼분위 경계. 결측은 가장 낮은 운임 구간으로 처리한다.
        fare_band = 3 if fare is None or fare <= 8.6625 else (2 if fare <= 26 else 1)
        return cls.encode_profile(
            passenger.booking.pclass, passenger.social, passenger.age, fare_band, passenger.embarked
        )

    @classmethod
    def encode_profile(cls, pclass: PClass, social: SocialStatus, age: Age,
                       fare_band: int, embarked: Embarked) -> dict[str, int]:
        # 모델의 연령 구간은 도메인의 Age.age_group과 경계가 다르다.
        age_group = 0 if age.value is None else 1 + bisect_right((13, 19, 40, 60), age.value)
        return {
            "Pclass": int(pclass.value),
            "Gender": {GenderType.MALE: 1, GenderType.FEMALE: 2, GenderType.UNKNOWN: 0}[social.gender.value],
            "Title": cls.TITLE_CODES[social.title.value],
            "AgeGroup": age_group,
            "FareBand": fare_band,
            "Embarked": cls.PORT_CODES[embarked.value],
        }
