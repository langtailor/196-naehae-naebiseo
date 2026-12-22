from __future__ import annotations
import re
from dataclasses import dataclass
from enum import Enum
from typing import Optional




@dataclass(frozen=True)
class SocialStatus:
    gender: Gender
    title: Title

    @classmethod
    def from_raw(cls, sex: Optional[str], name: Optional[str]) -> "SocialStatus":
        return cls(
            gender=Gender.from_raw(sex),
            title=Title.from_name(name),
        )

    @property
    def is_high_priority(self) -> bool:
        return self.gender.is_female() or self.title.value == TitleType.MASTER

    def __str__(self) -> str:
        return f"{self.gender}/{self.title}"
