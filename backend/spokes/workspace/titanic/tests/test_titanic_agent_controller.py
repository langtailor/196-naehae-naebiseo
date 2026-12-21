import asyncio
import json

from backend.shared.agent_gateway import AgentTask
from backend.spokes.workspace.titanic.adapter.inbound.agent.titanic_agent_controller import (
    AgentInputData, AgentInputPort, TitanicAgentController,
)
from backend.spokes.workspace.titanic.adapter.inbound.agent.titanic_agent_presenter import (
    TitanicAgentPresenter,
)
from backend.spokes.workspace.titanic.adapter.inbound.agent.titanic_intent_keywords import classify
from backend.spokes.workspace.titanic.adapter.outbound.repositories.csv_passenger_repository import (
    CsvPassengerRepository,
)
from backend.spokes.workspace.titanic.domain.entities.processing_model import TrainPage
from backend.spokes.workspace.titanic.use_cases.data_objects.titanic_output_data import TrainSummaryOutputData
from backend.spokes.workspace.titanic.use_cases.interactors.extract_interactor import ExtractInteractor


class FakeInteractor(AgentInputPort):
    def __init__(self, output=None):
        self.output = output
        self.inputs = []

    async def execute(self, input_data: AgentInputData, presenter: TitanicAgentPresenter) -> None:
        self.inputs.append(input_data)
        presenter.present_progress("조회")
        if self.output is None:
            presenter.present_failure("EMPTY", "데이터가 없습니다.")
        else:
            presenter.present_success(self.output)


def task(request):
    return AgentTask("student", "student", request)


def test_statistics():
    stats = FakeInteractor(TrainSummaryOutputData(94, 418, 91, 96.81))
    controller = TitanicAgentController(statistics=stats)
    message = "1등석 여자 생존율 알려줘"
    result = asyncio.run(controller.run(task(message)))
    assert stats.inputs == [AgentInputData(message, 1, "female")]
    assert (result.agent, result.intent, result.status) == ("titanic", "STATISTICS", "success")
    assert "94명" in result.text
    assert json.loads(json.dumps(result.data))["survival_rate"] == 96.81


def test_search():
    page = TrainPage(rows=[{"PassengerId": "1", "Name": "Kim"}], total=1, page=1, page_size=20)
    search = FakeInteractor(page)
    controller = TitanicAgentController(passenger_search=search)
    result = asyncio.run(controller.run(task("3등석 승객 누구야")))
    assert search.inputs[0].pclass == 3
    assert result.intent == "PASSENGER_SEARCH"
    assert result.status == "success"
    assert json.loads(json.dumps(result.data)) == page.model_dump()


def test_classification_and_missing_handler():
    controller = TitanicAgentController()
    assert not controller.can_handle(task("안녕"))
    assert controller.can_handle(task("통계"))
    assert classify("승객 승객 통계").name == "STATISTICS"
    assert classify("승객 누구 통계").name == "PASSENGER_SEARCH"
    result = asyncio.run(controller.run(task("통계")))
    assert result.status == "failure"
    assert result.data == {"code": "NOT_SUPPORTED"}


def test_failure():
    controller = TitanicAgentController(statistics=FakeInteractor())
    result = asyncio.run(controller.run(task("평균")))
    assert result.status == "failure"
    assert result.data["code"] == "EMPTY"


def test_existing_extract_port():
    controller = TitanicAgentController(ExtractInteractor(CsvPassengerRepository()))
    summary = asyncio.run(controller.run(task("생존율")))
    assert summary.data["survival_rate"] == 38.38
    result = asyncio.run(controller.run(task("3등석 승객 누구야")))
    assert result.data["total"] == 491
    assert all(row["Pclass"] == "3" for row in result.data["rows"])
    unsupported = asyncio.run(controller.run(task("1등석 여자 생존율 알려줘")))
    assert unsupported.data == {"code": "NOT_SUPPORTED"}
