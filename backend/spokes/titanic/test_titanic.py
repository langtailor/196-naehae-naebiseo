import pytest

from backend.spokes.titanic.app.services.titanic_service import TitanicService
from backend.spokes.titanic.domain.strategy.random_forest_strategy import RandomForestStrategy


@pytest.fixture(scope="module")
def service() -> TitanicService:
    service = TitanicService()
    service.preprocess()
    return service


class TestTitanic:
    def test_preprocess(self, service: TitanicService):
        assert service.train.shape == (891, len(TitanicService.FEATURE_COLUMNS))
        assert service.test.shape == (418, len(TitanicService.FEATURE_COLUMNS))
        assert len(service.label) == 891
        assert len(service.test_ids) == 418
        assert not service.train.isna().any().any()
        assert not service.test.isna().any().any()

    def test_learning_scores_all_strategies(self, service: TitanicService):
        service.modeling(None)
        scores = service.learning()

        assert set(scores) == {strategy.name for strategy in service.strategies}
        for name, score in scores.items():
            print(f"{name}: {score:.4f}")
            assert 0.0 <= score <= 1.0, name

    def test_learning_scores_selected_strategy(self, service: TitanicService):
        strategy = RandomForestStrategy()
        service.modeling(strategy)
        scores = service.learning()

        assert list(scores) == [strategy.name]

    def test_postprocessing_predicts_test_set(self, service: TitanicService):
        service.modeling(RandomForestStrategy())
        predictions = service.postprocessing()

        assert len(predictions) == len(service.test_ids)
        assert set(predictions) <= {0, 1}
        assert service.predictions == predictions
        assert service.estimator is not None

    def test_postprocessing_requires_strategy(self):
        service = TitanicService()
        service.preprocess()
        with pytest.raises(RuntimeError):
            service.postprocessing()

    def test_requires_preprocess(self):
        service = TitanicService()
        with pytest.raises(RuntimeError):
            service.learning()
        with pytest.raises(RuntimeError):
            service.postprocessing(RandomForestStrategy())
