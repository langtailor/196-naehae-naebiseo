from collections.abc import Mapping

from ....domain.entities.titanic_entity import PassengerEntity
from ....domain.value_objects.age_value_object import Age
from ....domain.value_objects.booking_value_object import BookingInfo
from ....domain.value_objects.cabin_value_object import Cabin
from ....domain.value_objects.embarked_value_object import Embarked
from ....domain.value_objects.social_value_object import SocialStatus
from ....domain.value_objects.survived_value_object import SurvivalStatus


def passenger_from_row(row: Mapping[str, str]) -> PassengerEntity:
    """train.csv와 정답 열이 없는 test.csv의 원본 행을 승객으로 변환한다."""
    return PassengerEntity(
        passenger_id=int(row["PassengerId"]),
        name=row["Name"],
        social=SocialStatus.from_raw(row["Sex"], row["Name"]),
        age=Age.from_raw(row["Age"]),
        sib_sp=int(row["SibSp"]),
        parch=int(row["Parch"]),
        booking=BookingInfo.from_raw(row["Pclass"], row["Fare"], row["Ticket"]),
        cabin=Cabin.from_raw(row["Cabin"]),
        embarked=Embarked.from_raw(row["Embarked"]),
        survival=SurvivalStatus.from_raw(row.get("Survived")),
    )
