from pydantic import BaseModel


class FeatureModel:

    def __init__(self):
        pass


class FeatureUploadResult(BaseModel):
    file_name: str
    saved_name: str
    row_count: int
    column_count: int
    columns: list[str]
    preview_rows: list[dict[str, str]]
