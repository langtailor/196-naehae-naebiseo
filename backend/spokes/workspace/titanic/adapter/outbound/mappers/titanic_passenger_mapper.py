from ....domain.entities.titanic_entity import PassengerEntity
from ....domain.value_objects.age_value_object import Age
from ....domain.value_objects.booking_value_object import BookingInfo, Fare, PClass, PClassType, Ticket
from ....domain.value_objects.cabin_value_object import Cabin
from ....domain.value_objects.embarked_value_object import Embarked, EmbarkedType
from ....domain.value_objects.social_value_object import SocialStatus
from ....domain.value_objects.survived_value_object import SurvivalStatus
from ..orm.titanic_passenger_orm import TitanicPassengerOrm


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
