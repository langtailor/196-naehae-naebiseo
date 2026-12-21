from ....use_cases.dtos.titanic_input_data import TrainPageInputData
from ....use_cases.dtos.titanic_output_data import ChatOutputData
from ....use_cases.ports.extract_input_port import ExtractInputPort
from .titanic_agent_presenter import TitanicAgentPresenter


class TitanicAgentController:
    """허브에서 호출하는 입구. 저장소 선택은 인터랙터를 조립하는 호출자에게 맡긴다."""

    def __init__(self, extract: ExtractInputPort) -> None:
        self._extract = extract
        self._presenter = TitanicAgentPresenter()

    def summary(self) -> ChatOutputData:
        return self._extract.get_summary(self._presenter)

    def search_train(
        self, *, column: str = "", query: str = "", missing: bool = False, page: int = 1
    ) -> ChatOutputData:
        request = TrainPageInputData(column=column, query=query, missing=missing, page=page)
        return self._extract.search_train(request, self._presenter)
