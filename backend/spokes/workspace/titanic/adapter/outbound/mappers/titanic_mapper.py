from ....domain.entities.titanic_entity import PassengerEntity
from ....domain.vos.age_vo import Age
from ....domain.vos.booking_vo import BookingInfo, Fare, PClass, PClassType, Ticket
from ....domain.vos.cabin_vo import Cabin
from ....domain.vos.embarked_vo import Embarked, EmbarkedType
from ....domain.vos.social_vo import SocialStatus
from ....domain.vos.survived_vo import SurvivalStatus
from ..orm.titanic_orm import TitanicPassengerOrm


def to_entity(row: TitanicPassengerOrm) -> PassengerEntity:
    return PassengerEntity(
        passenger_id=row.passenger_id,
        name=row.name,
        social=SocialStatus.from_raw(row.gender, row.name),
        age=Age(row.age),
        sib_sp=row.sib_sp,
        parch=row.parch,
        survival=SurvivalStatus(row.survived),
        booking=BookingInfo(PClass(PClassType(row.pclass)), Fare(row.fare), Ticket(row.ticket)),
        cabin=Cabin(row.cabin),
        embarked=Embarked.from_raw(row.embarked),
    )


def to_orm(passenger: PassengerEntity) -> TitanicPassengerOrm:
    port = passenger.embarked.value
    return TitanicPassengerOrm(
        passenger_id=passenger.passenger_id,
        name=passenger.name,
        gender=passenger.social.gender.value.value,
        age=passenger.age.value,
        sib_sp=passenger.sib_sp,
        parch=passenger.parch,
        survived=passenger.survival.survived,
        pclass=passenger.booking.pclass.value.value,
        ticket=passenger.booking.ticket.value,
        fare=passenger.booking.fare.value,
        cabin=passenger.cabin.value,
        embarked=None if port is EmbarkedType.UNKNOWN else port.value,
    )
