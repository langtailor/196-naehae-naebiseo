import asyncio
from abc import ABC, abstractmethod
from dataclasses import dataclass

from backend.shared.agent_gateway import AgentGateway, AgentResult, AgentTask
from ....use_cases.data_objects.titanic_input_data import TrainPageInputData
from ....use_cases.data_objects.titanic_output_data import ChatOutputData
from ....use_cases.ports.extract_input_port import ExtractInputPort
from ....use_cases.ports.passenger_repository import DataSourceError
from .titanic_agent_presenter import TitanicAgentPresenter
from .titanic_intent_keywords import classify


@dataclass(frozen=True)
class AgentInputData:
    request: str
    pclass: int | None = None
    gender: str | None = None


class AgentInputPort(ABC):
    """기존 동기 조회 포트를 변경하지 않고 허브의 비동기 호출을 받는다."""

    @abstractmethod
    async def execute(self, input_data: AgentInputData, presenter: TitanicAgentPresenter) -> None:
        ...


class _ExtractAdapter(AgentInputPort):
    def __init__(self, extract: ExtractInputPort) -> None:
        self.extract = extract

    async def execute(self, input_data: AgentInputData, presenter: TitanicAgentPresenter) -> None:
        if presenter.intent == "STATISTICS":
            if input_data.pclass or input_data.gender:
                presenter.present_failure("NOT_SUPPORTED", "조건별 통계는 아직 지원하지 않습니다.")
                return
            await asyncio.to_thread(self.extract.get_summary, presenter)
            return

        # 기존 부분 문자열 검색에서 male은 female까지 일치한다.
        if input_data.gender == "male" or (input_data.gender and input_data.pclass):
            presenter.present_failure("NOT_SUPPORTED", "이 조건으로는 승객을 정확히 조회할 수 없습니다.")
            return
        page = TrainPageInputData()
        if input_data.pclass:
            page = TrainPageInputData(column="Pclass", query=str(input_data.pclass))
        elif input_data.gender:
            page = TrainPageInputData(column="Sex", query=input_data.gender)
        await asyncio.to_thread(self.extract.search_train, page, presenter)


class TitanicAgentController(AgentGateway):
    name = "titanic"

    def __init__(
        self, extract: ExtractInputPort | None = None, *,
        statistics: AgentInputPort | None = None,
        passenger_search: AgentInputPort | None = None,
    ) -> None:
        self._extract = extract
        fallback = _ExtractAdapter(extract) if extract is not None else None
        self._handlers = {
            "STATISTICS": statistics if statistics is not None else fallback,
            "PASSENGER_SEARCH": passenger_search if passenger_search is not None else fallback,
        }

    def can_handle(self, task: AgentTask) -> bool:
        return classify(task.request) is not None

    async def run(self, task: AgentTask) -> AgentResult:
        classes = [n for n in (1, 2, 3) if f"{n}등석" in task.request]
        genders = [word for word in ("남자", "여자") if word in task.request]
        filters = [f"{n}등석" for n in classes] + genders
        # 등급·성별이 질문의 의도보다 높은 점수를 얻지 않도록 먼저 분리한다.
        question = task.request
        for word in filters:
            question = question.replace(word, "")
        intent = classify(question) or classify(task.request)
        name = intent.name if intent else "UNKNOWN"
        presenter = TitanicAgentPresenter(name, " ".join(filters))
        interactor = self._handlers.get(name)
        if interactor is None:
            presenter.present_failure("NOT_SUPPORTED", "지원하지 않는 타이타닉 요청입니다.")
        elif len(classes) > 1 or len(genders) > 1:
            presenter.present_failure("NOT_SUPPORTED", "등급과 성별은 각각 하나씩 선택해 주세요.")
        else:
            data = AgentInputData(
                request=task.request,
                pclass=classes[0] if classes else None,
                gender=("female" if genders[0] == "여자" else "male") if genders else None,
            )
            try:
                await interactor.execute(data, presenter)
            except DataSourceError:
                presenter.present_failure("DATA_SOURCE_ERROR", "타이타닉 데이터를 읽을 수 없습니다.")
            if presenter.result is None:
                presenter.present_failure("NO_RESULT", "조회 결과를 받지 못했습니다.")
        assert presenter.result is not None
        return presenter.result

    # 기존 동기 호출과 반환 형식을 유지한다.
    def summary(self) -> ChatOutputData:
        if self._extract is None:
            raise RuntimeError("기존 조회 포트가 필요합니다.")
        return self._extract.get_summary(TitanicAgentPresenter("STATISTICS"))

    def search_train(
        self, *, column: str = "", query: str = "", missing: bool = False, page: int = 1
    ) -> ChatOutputData:
        if self._extract is None:
            raise RuntimeError("기존 조회 포트가 필요합니다.")
        request = TrainPageInputData(column=column, query=query, missing=missing, page=page)
        return self._extract.search_train(request, TitanicAgentPresenter("PASSENGER_SEARCH"))
