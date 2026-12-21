from dataclasses import dataclass

from pydantic import BaseModel


@dataclass(frozen=True)
class GetByIdOutputData:
    id: int
    name: str


class ChatOutputData(BaseModel):
    text: str


class ReportSummaryOutputData(BaseModel):
    generated_at: str
    total_passengers: int
    total_survivors: int
    survival_rate: float
    male_survival_rate: float
    female_survival_rate: float
    class_1_survival_rate: float
    class_2_survival_rate: float
    class_3_survival_rate: float
    avg_age: float


@dataclass(frozen=True)
class UploadRecordsOutputData:
    """수정 불가능한 순수 결과 배달부 DTO"""
    success: bool
    uploaded_count: int
    message: str


@dataclass(frozen=True)
class TrainSummaryOutputData:
    """요약 통계는 두 채널에서 같은 값과 단위(%)를 사용한다."""

    count: int
    test_count: int
    survivor_count: int
    survival_rate: float
