from dataclasses import dataclass
from typing import Literal, Optional

from ...domain.constants.measurement_scale import Scale
from .titanic_input_data import PreprocessingRules


@dataclass(frozen=True)
class GetByIdOutputData:
    id: int
    name: str


@dataclass(frozen=True)
class ChatOutputData:
    text: str


@dataclass(frozen=True)
class ReportSummaryOutputData:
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


@dataclass(frozen=True)
class StrategyScore:
    strategy: str
    accuracy: float
    baseline_diff: float


@dataclass(frozen=True)
class LearningResult:
    baseline_accuracy: float
    scores: list[StrategyScore]


@dataclass
class ColumnDiagnosis:
    column: str
    measurement_scale: Scale
    data_type: Literal["integer", "decimal", "text"]
    missing_count: int
    missing_percent: float
    outlier_count: Optional[int] = None
    lower_bound: Optional[float] = None
    upper_bound: Optional[float] = None


@dataclass(frozen=True)
class PreprocessingResult:
    rules: PreprocessingRules
    rows: list[dict[str, str]]
    feature_columns: list[str]
    feature_scales: dict[str, Scale]
    excluded_columns: list[str]
    before_count: int
    after_count: int
    filled_count: int
    changed_indices: list[int]
    changed_ids: list[str]
    age_median: Optional[float]
