from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from ......use_cases.data_objects.titanic_input_data import PreprocessingRules as RulesInput


class PreprocessingRules(BaseModel):
    model_config = ConfigDict(extra="forbid")
    Age: Literal["keep", "median"] = "keep"
    pclass_scale: Literal["ordinal", "nominal"] = "ordinal"
    excluded_columns: list[str] = Field(default_factory=list)
    # Keep accepting requests from the original Cabin dropdown.
    Cabin: Literal["keep", "exclude"] = "keep"

    def to_input(self) -> RulesInput:
        return RulesInput(**self.model_dump())
