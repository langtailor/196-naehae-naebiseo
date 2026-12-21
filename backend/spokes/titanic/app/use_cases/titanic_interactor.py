from pathlib import Path
import csv

import pandas as pd

from backend.spokes.titanic.app.ports.input.titanic_use_case import TitanicUseCase
from backend.spokes.titanic.app.services.extract_service import read_train
from backend.spokes.titanic.domain.strategies.decision_tree_strategy import DecisionTreeStrategy
from backend.spokes.titanic.domain.strategies.learning_stragtegy import LearningStrategy
from backend.spokes.titanic.domain.strategies.logistic_regression_strategy import LogisticRegressionStrategy
from backend.spokes.titanic.domain.strategies.naive_bayes_strategy import NaiveBayesStrategy
from backend.spokes.titanic.domain.strategies.random_forest_strategy import RandomForestStrategy
from backend.spokes.titanic.domain.strategies.svm_strategy import SVMStrategy
from backend.spokes.titanic.domain.strategies.xgboost_strategy import XGBoostStrategy

from ...domain.entities.processing_model import LearningResult, StrategyScore
from ...domain.entities.titanic_model import TitanicModel


class TitanicInteractor(TitanicUseCase):
    """Context: organizes the workflow and delegates algorithms to strategies."""

    FEATURE_COLUMNS = [
        "Pclass", "Gender", "Title", "AgeGroup", "FareBand", "Embarked",
    ]

    def __init__(self):
        self.train: pd.DataFrame | None = None
        self.label: pd.Series | None = None
        self.test: pd.DataFrame | None = None
        self.test_ids: list[int] = []

        self.strategy: LearningStrategy | None = None
        self.estimator = None
        self.predictions: list[int] | None = None

        self.strategies = [
            DecisionTreeStrategy(),
            RandomForestStrategy(),
            LogisticRegressionStrategy(),
            NaiveBayesStrategy(),
            SVMStrategy(),
            XGBoostStrategy(),
        ]
    
    @staticmethod
    def encode_row(row: dict[str, str]) -> dict[str, int]:
        return TitanicModel.from_row(row).to_features()

    def preprocess(self) -> None:
        """Load CSV files and encode each passenger."""
        train_rows = read_train()
        test_rows = pd.read_csv("test.csv")

        train = pd.DataFrame(
            [self.encode_row(row) for row in train_rows],
            columns=self.FEATURE_COLUMNS,
        )
        test = pd.DataFrame(
            [self.encode_row(row) for row in test_rows],
            columns=self.FEATURE_COLUMNS,
        )
        label = pd.Series(
            [int(row["Survived"]) for row in train_rows],
            name="Survived",
        )
        test_ids = [int(row["PassengerId"]) for row in test_rows]

        self.train, self.test, self.label, self.test_ids = (
            train, test, label, test_ids
        )
        self.estimator = None
        self.predictions = None

    def modeling(self, strategy: LearningStrategy) -> None:
        """Select or replace the learning strategy."""
        self.strategy = strategy
        self.estimator = None
        self.predictions = None

    def learning(
        self, strategy: LearningStrategy | None = None
    ) -> dict[str, float]:
        """Evaluate one strategy, or all six if none has been selected."""
        self._require_preprocessed()

        selected = strategy if strategy is not None else self.strategy
        strategies = [selected] if selected is not None else self.strategies

        return {
            strategy.name: float(strategy.execute(self.train, self.label))
            for strategy in strategies
        }

    def evaluate_strategies(self) -> LearningResult:
        """Score all strategies and compare them with the majority-class baseline."""
        self.preprocess()
        scores = self.learning()
        baseline_accuracy = float(self.label.value_counts(normalize=True).max())

        return LearningResult(
            baseline_accuracy=round(baseline_accuracy, 4),
            scores=[
                StrategyScore(
                    strategy=name,
                    accuracy=round(accuracy, 4),
                    baseline_diff=round(accuracy - baseline_accuracy, 3),
                )
                for name, accuracy in sorted(
                    scores.items(), key=lambda item: item[1], reverse=True
                )
            ],
        )

    def postprocessing(
        self, strategy: LearningStrategy | None = None
    ) -> list[int]:
        """Fit the selected strategy on the full train set and predict."""
        self._require_preprocessed()

        selected = strategy if strategy is not None else self.strategy
        if selected is None:
            raise RuntimeError("modeling()으로 학습 전략을 먼저 선택하세요.")

        estimator = selected.create_pipeline()
        estimator.fit(self.train, self.label)
        predictions = [int(value) for value in estimator.predict(self.test)]

        self.strategy = selected
        self.estimator = estimator
        self.predictions = predictions

        return predictions

    def submit(
        self, output_path: str | Path | None = None
    ) -> list[dict[str, int]]:
        """Return Kaggle submission data; optionally save it to a local CSV."""
        if self.predictions is None:
            raise RuntimeError("postprocessing()을 먼저 실행하세요.")

        rows = [
            {"PassengerId": passenger_id, "Survived": survived}
            for passenger_id, survived in zip(self.test_ids, self.predictions)
        ]

        if output_path is not None:
            with Path(output_path).open(
                "w", encoding="utf-8", newline=""
            ) as file:
                writer = csv.DictWriter(
                    file, fieldnames=["PassengerId", "Survived"]
                )
                writer.writeheader()
                writer.writerows(rows)

        return rows

    def _require_preprocessed(self) -> None:
        if self.train is None or self.test is None or self.label is None:
            raise RuntimeError("preprocess()를 먼저 실행하세요.")