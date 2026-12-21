import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.spokes.workspace.titanic.adapter.inbound.agent.titanic_agent_controller import (
    TitanicAgentController,
)
from backend.spokes.workspace.titanic.adapter.inbound.api.v1.router import titanic_router
from backend.spokes.workspace.titanic.adapter.outbound.repositories.csv_passenger_repository import (
    CsvPassengerRepository,
)
from backend.spokes.workspace.titanic.use_cases.interactors.extract_interactor import ExtractInteractor


@pytest.fixture
def client():
    app = FastAPI()
    app.include_router(titanic_router.router)
    with TestClient(app) as http:
        yield http


def test_summary_channels(client):
    service = ExtractInteractor(CsvPassengerRepository())
    expected = dict(count=891, test_count=418, survivor_count=342, survival_rate=38.38)
    assert service.extract_train_data() == expected
    assert client.get("/titanic").json() == expected
    message = TitanicAgentController(service).summary().text
    assert all(str(value) in message for value in expected.values())


def test_search_channels(client):
    service = ExtractInteractor(CsvPassengerRepository())
    agent = TitanicAgentController(service)
    params = dict(column="Age", query="", missing=True, page=2)
    page = service.train_page(**params)
    assert page.total == 177
    assert client.get("/titanic/train", params=params).json() == page.model_dump()
    text = agent.search_train(**params).text
    assert all(row["Name"] in text for row in page.rows)
    assert "표시할 승객이 없습니다" in agent.search_train(query="no-such-passenger").text
    with pytest.raises(ValueError):
        agent.search_train(page=0)


def test_http_errors(client, monkeypatch, tmp_path):
    assert client.get("/titanic/train?page=0").status_code == 422
    assert client.get("/titanic/train?column=unknown").status_code == 422
    monkeypatch.setattr(titanic_router.repository, "directory", tmp_path)
    for path in ("/titanic", "/titanic/train"):
        response = client.get(path)
        assert response.status_code == 500
        assert response.json() == {"detail": titanic_router.DATA_ERROR_DETAIL}


def test_existing_processing_contract(client):
    assert len(client.get("/titanic/diagnosis").json()) == 12
    result = client.post("/titanic/preprocess", json={"Age": "median"})
    assert result.json()["filled_count"] == 177
    assert client.post("/titanic/predict", json={"age": -1}).status_code == 422
    prediction = client.post("/titanic/predict", json={"age": 24, "gender": "female", "pclass": 1})
    assert set(prediction.json()) == {"survived", "strategy"}


def test_preprocessing_request_boundary(client):
    from dataclasses import is_dataclass

    from backend.spokes.workspace.titanic.adapter.inbound.api.v1.schema.titanic_schema import (
        PreprocessingRules,
    )

    rules = PreprocessingRules(Age="median").to_input()
    assert is_dataclass(rules)
    assert rules.Age == "median"
    assert rules.excluded_columns is not PreprocessingRules().to_input().excluded_columns
    for invalid in ({"Age": "unknown"}, {"extra": True}, {"excluded_columns": ["Survived"]}):
        assert client.post("/titanic/preprocess", json=invalid).status_code == 422


def test_learning_dataclasses_and_http_response(client, monkeypatch):
    from dataclasses import asdict, is_dataclass

    service = titanic_router.TitanicInteractor
    monkeypatch.setattr(service, "learning", lambda self: {"sample": 0.75})
    result = service(titanic_router.repository).evaluate_strategies()
    assert is_dataclass(result)
    assert is_dataclass(result.scores[0])
    assert client.get("/titanic/learning").json() == asdict(result)
