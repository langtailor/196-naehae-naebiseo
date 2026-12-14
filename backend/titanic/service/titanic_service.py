import csv
from pathlib import Path
from statistics import median, quantiles
from typing import Union

from ..model.titanic_model import ColumnDiagnosis, PreprocessingResult, PreprocessingRules, Scale, TrainPage


DATA_DIR = Path(__file__).resolve().parents[1] / "data"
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


def read_train() -> list[dict[str, str]]:
    with (DATA_DIR / "train.csv").open(encoding="utf-8-sig", newline="") as source:
        return list(csv.DictReader(source))


class TitanicService:
    def extract_train_data(self) -> dict[str, Union[int, float]]:
        rows = read_train()
        with (DATA_DIR / "test.csv").open(encoding="utf-8-sig", newline="") as test_file:
            test_count = sum(1 for _ in csv.DictReader(test_file))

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
            if column in ("Age", "Fare"):
                data_type = "decimal"
            elif column in ("PassengerId", "Survived", "Pclass", "SibSp", "Parch"):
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
            age_median = median(float(row["Age"]) for row in rows if row["Age"].strip())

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
