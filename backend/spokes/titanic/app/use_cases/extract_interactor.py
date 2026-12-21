import csv
from pathlib import Path
from statistics import median, quantiles
from typing import Union
from ...adapter.inbound.api.v1.schema.titanic_schema import ColumnDiagnosis, PreprocessingResult, PreprocessingRules
from ...domain.entities.processing_model import Scale, TrainPage
from ..ports.input.extract_use_case import ExtractUseCase


DATA_DIR = Path(__file__).resolve().parents[1] / "data"
TRAIN_COLUMNS = (
    "PassengerId", "Survived", "Pclass", "Name", "Sex", "Age",
    "SibSp", "Parch", "Ticket", "Fare", "Cabin", "Embarked",
)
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


class DataSourceError(Exception):
    """A Titanic CSV file is missing, unreadable or malformed."""


def read_csv(file_name: str) -> list[dict[str, str]]:
    try:
        with (DATA_DIR / file_name).open(encoding="utf-8-sig", newline="") as source:
            rows = list(csv.DictReader(source))
    except (OSError, UnicodeDecodeError, csv.Error) as error:
        raise DataSourceError(f"Cannot read {file_name}") from error
    # DictReader stores extra values under None and fills short rows with None.
    if any(None in row or None in row.values() for row in rows):
        raise DataSourceError(f"Malformed row in {file_name}")
    return rows


def read_train() -> list[dict[str, str]]:
    rows = read_csv("train.csv")
    if not rows or tuple(rows[0]) != TRAIN_COLUMNS:
        raise DataSourceError("train.csv is empty or has unexpected columns")
    for row in rows:
        try:
            for column in INTEGER_COLUMNS:
                int(row[column])
            for column in DECIMAL_COLUMNS:
                if row[column].strip():
                    float(row[column])
        except ValueError as error:
            raise DataSourceError(f"Invalid number in train.csv row {row['PassengerId']}") from error
    return rows


class ExtractInteractor(ExtractUseCase):
    def extract_train_data(self) -> dict[str, Union[int, float]]:
        rows = read_train()
        test_count = len(read_csv("test.csv"))

        count = len(rows)
        survivor_count = sum(row["Survived"] == "1" for row in rows)
        return {
            "count": count,
            "test_count": test_count,
            "survivor_count": survivor_count,
            "survival_rate": round(survivor_count * 100 / count, 2) if count else 0.0,
        }

    def get_train_passengers(self) -> list[dict[str, Union[int, float, str, bool, None]]]:
        return [
            {
                "passenger_id": int(row["PassengerId"]),
                "name": row["Name"],
                "gender": row["Sex"],
                "age": float(row["Age"]) if row["Age"] else None,
                "pclass": int(row["Pclass"]),
                "survived": row["Survived"] == "1",
            }
            for row in read_train()
        ]

    def train_page(self, column: str, query: str, missing: bool, page: int) -> TrainPage:
        rows = read_train()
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
        rows = read_train()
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
        rows = read_train()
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
