from collections.abc import Mapping

from ....domain.entities.titanic_entity import PassengerEntity
from ....domain.vos.age_vo import Age
from ....domain.vos.booking_vo import BookingInfo
from ....domain.vos.cabin_vo import Cabin
from ....domain.vos.embarked_vo import Embarked
from ....domain.vos.social_vo import SocialStatus
from ....domain.vos.survived_vo import SurvivalStatus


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
