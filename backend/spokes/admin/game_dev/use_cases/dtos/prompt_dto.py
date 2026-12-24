from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PromptRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=1, max_length=100)
    content: str = Field(min_length=1, max_length=10000)


class PromptDto(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime
