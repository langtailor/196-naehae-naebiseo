from dataclasses import dataclass, field

from ..vos.age_vo import Age, AgeGroup
from ..vos.booking_vo import BookingInfo
from ..vos.cabin_vo import Cabin
from ..vos.embarked_vo import Embarked
from ..vos.social_vo import SocialStatus
from ..vos.survived_vo import SurvivalStatus


@dataclass(frozen=True)
class PassengerEntity:
    """같은 승객인지 여부는 PassengerId로만 판단한다."""

    passenger_id: int
    name: str = field(compare=False)
    social: SocialStatus = field(compare=False)
    age: Age = field(compare=False)
    sib_sp: int = field(compare=False)
    parch: int = field(compare=False)
    booking: BookingInfo = field(compare=False)
    cabin: Cabin = field(compare=False)
    embarked: Embarked = field(compare=False)
    survival: SurvivalStatus = field(compare=False)

    def __post_init__(self) -> None:
        if self.passenger_id <= 0:
            raise ValueError("승객 번호는 양수여야 합니다.")
        if self.sib_sp < 0 or self.parch < 0:
            raise ValueError("동반 가족 수는 음수일 수 없습니다.")

    @property
    def family_size(self) -> int:
        return 1 + self.sib_sp + self.parch

    @property
    def is_alone(self) -> bool:
        return self.family_size == 1

    @property
    def is_child(self) -> bool | None:
        if self.age.is_unknown:
            return None
        return self.age.age_group in (AgeGroup.BABY, AgeGroup.CHILD)
