from dataclasses import asdict
from statistics import median, quantiles
from typing import Union

from ..data_objects.titanic_output_data import TrainSummaryOutputData
from ..data_objects.titanic_input_data import TrainPageInputData
from ..ports.extract_output_port import ExtractOutputPort, PageResult, SummaryResult
from ..data_objects.processing import ColumnDiagnosis, PreprocessingResult, PreprocessingRules
from ...domain.entities.processing_model import Scale, TrainPage
from ..ports.extract_input_port import ExtractInputPort
from ..ports.passenger_repository import DataSourceError, PassengerRepository


INTEGER_COLUMNS = ("PassengerId", "Survived", "Pclass", "SibSp", "Parch")
DECIMAL_COLUMNS = ("Age", "Fare")
PAGE_SIZE = 20

# The scale describes what each value represents, independently of its storage type.
MEASUREMENT_SCALES: dict[str, Scale] = {
    "PassengerId": "nominal",
    "Survived": "nominal",
    "Pclass": "ordinal",
    "Name": "nominal",
    "Sex": "nominal",
    "Age": "ratio",
    "SibSp": "ratio",
    "Parch": "ratio",
    "Ticket": "nominal",
    "Fare": "ratio",
    "Cabin": "nominal",
    "Embarked": "nominal",
}


class ExtractInteractor(ExtractInputPort):
    """공통 조회 흐름을 담당한다.

    입력 포트로 요청을 받고 CSV 포트로 원본을 읽는다. 계산한 결과는 호출자가
    전달한 출력 포트에 넘기므로 여기서는 FastAPI나 허브의 응답 형식을 몰라도 된다.
    """

    def __init__(self, repository: PassengerRepository):
        self.repository = repository

    def get_summary(self, output: ExtractOutputPort[SummaryResult, PageResult]) -> SummaryResult:
        return output.present_summary(self._summary())

    def search_train(
        self, request: TrainPageInputData, output: ExtractOutputPort[SummaryResult, PageResult]
    ) -> PageResult:
        data = self.train_page(request.column, request.query, request.missing, request.page)
        return output.present_page(data)

    def extract_test_data(self) -> dict[str, int]:
        return {"count": len(self.repository.test_passengers())}

    def extract_train_data(self) -> dict[str, Union[int, float]]:
        # 기존 파이썬 호출자는 이전과 동일하게 딕셔너리를 받는다.
        return asdict(self._summary())

    def _summary(self) -> TrainSummaryOutputData:
        rows = self.repository.train_rows()
        test_count = self.extract_test_data()["count"]

        count = len(rows)
        survivor_count = sum(row["Survived"] == "1" for row in rows)
        return TrainSummaryOutputData(
            count=count,
            test_count=test_count,
            survivor_count=survivor_count,
            survival_rate=round(survivor_count * 100 / count, 2) if count else 0.0,
        )

    def get_train_passengers(self) -> list[dict[str, Union[int, float, str, bool, None]]]:
        return [
            {
                "passenger_id": passenger.passenger_id,
                "name": passenger.name,
                "gender": str(passenger.social.gender),
                "age": passenger.age.value,
                "pclass": int(passenger.booking.pclass.value),
                "survived": passenger.survival.survived,
            }
            for passenger in self.repository.train_passengers()
        ]

    def train_page(self, column: str, query: str, missing: bool, page: int) -> TrainPage:
        rows = self.repository.train_rows()
        if column and column not in rows[0]:
            raise ValueError("Unknown column")
        needle = query.strip().casefold()

        def matches(row: dict[str, str]) -> bool:
            values = [row[column]] if column else row.values()
            return (not missing or any(not value.strip() for value in values)) and (
                not needle or any(needle in value.casefold() for value in values)
            )

        filtered = [row for row in rows if matches(row)]
        start = (page - 1) * PAGE_SIZE
        return TrainPage(rows=filtered[start:start + PAGE_SIZE], total=len(filtered),
                         page=page, page_size=PAGE_SIZE)

    def diagnose(self) -> list[ColumnDiagnosis]:
        rows = self.repository.train_rows()
        diagnostics = []
        for column in rows[0]:
            values = [row[column] for row in rows if row[column].strip()]
            missing = len(rows) - len(values)
            if column in DECIMAL_COLUMNS:
                data_type = "decimal"
            elif column in INTEGER_COLUMNS:
                data_type = "integer"
            else:
                data_type = "text"
            item = ColumnDiagnosis(
                column=column, data_type=data_type, measurement_scale=MEASUREMENT_SCALES[column],
                missing_count=missing, missing_percent=round(100 * missing / len(rows), 2),
            )
            if data_type == "decimal" and len(values) >= 2:
                numbers = [float(value) for value in values]
                q1, _, q3 = quantiles(numbers, n=4, method="inclusive")
                margin = 1.5 * (q3 - q1)
                item.lower_bound = q1 - margin
                item.upper_bound = q3 + margin
                item.outlier_count = sum(
                    value < item.lower_bound or value > item.upper_bound for value in numbers
                )
            diagnostics.append(item)
        return diagnostics

    def preprocess(self, rules: PreprocessingRules) -> PreprocessingResult:
        rows = self.repository.train_rows()
        candidates = [key for key in rows[0] if key != "Survived"]
        omitted = set(rules.excluded_columns)
        if rules.Cabin == "exclude":
            omitted.add("Cabin")
        if not omitted.issubset(candidates) or len(omitted) == len(candidates):
            raise ValueError("Invalid feature selection")
        features = [key for key in candidates if key not in omitted]
        excluded = [key for key in candidates if key in omitted]
        rules = PreprocessingRules(
            pclass_scale=rules.pclass_scale,
            Age=rules.Age if "Age" in features else "keep",
            Cabin="exclude" if "Cabin" in omitted else "keep",
            excluded_columns=excluded,
        )
        feature_scales = {key: MEASUREMENT_SCALES[key] for key in features}
        if "Pclass" in feature_scales:
            feature_scales["Pclass"] = rules.pclass_scale

        age_median = None
        if rules.Age == "median":
            ages = [float(row["Age"]) for row in rows if row["Age"].strip()]
            if not ages:
                raise DataSourceError("No Age values to compute a median")
            age_median = median(ages)

        changed_indices = []
        processed = []
        for index, source in enumerate(rows):
            row = {key: value for key, value in source.items() if key not in excluded}
            if age_median is not None and not row["Age"].strip():
                row["Age"] = format(age_median, "g")
                changed_indices.append(index)
            processed.append(row)
        return PreprocessingResult(
            rules=rules, rows=processed, feature_columns=features, excluded_columns=excluded,
            feature_scales=feature_scales,
            before_count=len(rows), after_count=len(processed), filled_count=len(changed_indices),
            changed_indices=changed_indices, age_median=age_median,
            changed_ids=[rows[i]["PassengerId"] for i in changed_indices] if "PassengerId" in features else [],
        )
