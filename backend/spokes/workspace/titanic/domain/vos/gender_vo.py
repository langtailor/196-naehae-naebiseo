from __future__ import annotations
import re
from dataclasses import dataclass
from enum import Enum
from typing import Optional


class GenderType(str, Enum):
    MALE = "male"
    FEMALE = "female"
    UNKNOWN = "unknown"


@dataclass(frozen=True)
class GenderVo:
    value: GenderType

    @classmethod
    def from_raw(cls, raw: Optional[str]) -> "Gender":
        if raw is None:
            return cls(value=GenderType.UNKNOWN)
        mapping = {"male": GenderType.MALE, "female": GenderType.FEMALE}
        return cls(value=mapping.get(raw.strip().lower(), GenderType.UNKNOWN))

    def is_female(self) -> bool:
        return self.value == GenderType.FEMALE

    def is_male(self) -> bool:
        return self.value == GenderType.MALE

    def __str__(self) -> str:
        return self.value.value

