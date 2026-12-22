from __future__ import annotations
import re
from dataclasses import dataclass
from enum import Enum
from typing import Optional




class TitleType(str, Enum):
    MR = "Mr"
    MISS = "Miss"
    MRS = "Mrs"
    MASTER = "Master"
    CLERGY = "Rev"
    ROYAL = "Royal"
    RARE = "Rare"
    UNKNOWN = "Unknown"


_RARE = {"Capt", "Col", "Dr", "Major"}
_ROYAL = {"Countess", "Lady", "Sir", "Don", "Dona", "Jonkheer"}
_ALIAS = {"Mlle": "Miss", "Ms": "Miss", "Mme": "Mrs"}


@dataclass(frozen=True)
class TitleVo:
    value: TitleType

    @classmethod
    def from_name(cls, name: Optional[str]) -> "Title":
        if not name or not name.strip():
            return cls(value=TitleType.UNKNOWN)
        match = re.search(r"([A-Za-z]+)\.", name)
        if not match:
            return cls(value=TitleType.UNKNOWN)
        raw = _ALIAS.get(match.group(1), match.group(1))
        if raw in _RARE:
            return cls(value=TitleType.RARE)
        if raw in _ROYAL:
            return cls(value=TitleType.ROYAL)
        try:
            return cls(value=TitleType(raw))
        except ValueError:
            return cls(value=TitleType.UNKNOWN)

    @property
    def is_rare(self) -> bool:
        return self.value == TitleType.RARE

    @property
    def is_royal(self) -> bool:
        return self.value == TitleType.ROYAL

    def __str__(self) -> str:
        return self.value.value