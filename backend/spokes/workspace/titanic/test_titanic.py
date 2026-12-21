from dataclasses import replace

import pytest

from backend.spokes.workspace.titanic.adapter.outbound.mappers.passenger_mapper import passenger_from_row
from backend.spokes.workspace.titanic.adapter.outbound.repositories.csv_passenger_repository import CsvPassengerRepository
from backend.spokes.workspace.titanic.domain.entities.processing_model import PredictRequest
from backend.spokes.workspace.titanic.domain.services.feature_encoder import FeatureEncoder
from backend.spokes.workspace.titanic.domain.strategies.random_forest_strategy import RandomForestStrategy
from backend.spokes.workspace.titanic.domain.value_objects.age_value_object import Age
from backend.spokes.workspace.titanic.use_cases.interactors.predict_interactor import PredictInteractor
from backend.spokes.workspace.titanic.use_cases.interactors.titanic_interactor import TitanicInteractor


@pytest.fixture(scope="module")
def service() -> TitanicInteractor:
    service = TitanicInteractor(CsvPassengerRepository())
    service.preprocess()
    return service


class TestTitanic:
    def test_preprocess(self, service: TitanicInteractor):
        assert service.train.shape == (891, len(TitanicInteractor.FEATURE_COLUMNS))
        assert service.test.shape == (418, len(TitanicInteractor.FEATURE_COLUMNS))
        assert len(service.label) == 891
        assert len(service.test_ids) == 418
        assert not service.train.isna().any().any()
        assert not service.test.isna().any().any()

    def test_learning_scores_all_strategies(self, service: TitanicInteractor):
        service.modeling(None)
        scores = service.learning()

        assert set(scores) == {strategy.name for strategy in service.strategies}
        for name, score in scores.items():
            print(f"{name}: {score:.4f}")
            assert 0.0 <= score <= 1.0, name

    def test_learning_scores_selected_strategy(self, service: TitanicInteractor):
        strategy = RandomForestStrategy()
        service.modeling(strategy)
        scores = service.learning()

        assert list(scores) == [strategy.name]

    def test_postprocessing_predicts_test_set(self, service: TitanicInteractor):
        service.modeling(RandomForestStrategy())
        predictions = service.postprocessing()

        assert len(predictions) == len(service.test_ids)
        assert set(predictions) <= {0, 1}
        assert service.predictions == predictions
        assert service.estimator is not None

    def test_postprocessing_requires_strategy(self):
        service = TitanicInteractor(CsvPassengerRepository())
        service.preprocess()
        with pytest.raises(RuntimeError):
            service.postprocessing()

    def test_requires_preprocess(self):
        service = TitanicInteractor(CsvPassengerRepository())
        with pytest.raises(RuntimeError):
            service.learning()
        with pytest.raises(RuntimeError):
            service.postprocessing(RandomForestStrategy())


@pytest.fixture(scope="module")
def row():
    return CsvPassengerRepository().train_rows()[0]


def test_passenger_identity_and_family(row):
    passenger = passenger_from_row(row)
    assert passenger.family_size == 2
    assert not passenger.is_alone
    assert passenger.survival.survived is False
    assert passenger.booking.ticket.value == row["Ticket"]
    assert passenger.cabin.is_unknown
    corrected = replace(passenger, age=Age(None), sib_sp=0)
    assert corrected.is_child is None
    assert corrected.is_alone
    assert len({passenger, corrected}) == 1
    assert passenger != replace(passenger, passenger_id=2)


def test_test_set_has_no_target():
    passengers = CsvPassengerRepository().test_passengers()
    assert len(passengers) == 418
    assert all(p.survival.is_unknown for p in passengers)


@pytest.mark.parametrize("age,group", [("", 0), ("0.42", 1), ("13", 2), ("18", 2),
                                        ("19", 3), ("40", 4), ("60", 5)])
def test_age_boundaries(row, age, group):
    passenger = passenger_from_row({**row, "Age": age})
    assert FeatureEncoder.encode(passenger)["AgeGroup"] == group


@pytest.mark.parametrize("title,code", [("Mlle", 2), ("Mme", 3), ("Rev", 5), ("Dr", 6),
                                         ("the Countess", 7), ("Dona", 7)])
def test_titles(row, title, code):
    passenger = passenger_from_row({**row, "Name": f"Smith, {title}. A"})
    assert FeatureEncoder.encode(passenger)["Title"] == code


@pytest.mark.parametrize("fare,band", [("", 3), ("8.6625", 3), ("26", 2), ("26.01", 1)])
def test_fare_and_missing_port(row, fare, band):
    features = FeatureEncoder.encode(passenger_from_row({**row, "Fare": fare, "Embarked": ""}))
    assert features["FareBand"] == band
    assert features["Embarked"] == 1


def test_prediction_matches_training_features(row):
    request = PredictRequest(gender="male", age=22, pclass=3)
    assert PredictInteractor.encode_passenger(request) == FeatureEncoder.encode(passenger_from_row(row))


@pytest.mark.parametrize("column,value", [("Pclass", "4"), ("Age", "-1"), ("Ticket", ""),
                                           ("Fare", "-1"), ("Survived", "2"), ("Parch", "-1")])
def test_invalid_row(row, column, value):
    with pytest.raises(ValueError):
        passenger_from_row({**row, column: value})
