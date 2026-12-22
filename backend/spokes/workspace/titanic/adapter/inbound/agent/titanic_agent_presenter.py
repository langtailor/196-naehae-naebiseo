from dataclasses import asdict

from backend.shared.agent_gateway import AgentResult
from ....domain.entities.processing_model import TrainPage
from ....use_cases.data_objects.titanic_output_data import ChatOutputData, TrainSummaryOutputData
from ....use_cases.ports.extract_output_port import ExtractOutputPort


class TitanicAgentPresenter(ExtractOutputPort[ChatOutputData, ChatOutputData]):
    """요청 하나의 결과만 보관한다. 기존 동기 호출에는 대화용 DTO를 돌려준다."""

    def __init__(self, intent: str, subject: str = "") -> None:
        self.intent = intent
        self.subject = subject or "학습"
        self.result: AgentResult | None = None

    def present_success(self, output: TrainSummaryOutputData | TrainPage) -> None:
        if isinstance(output, TrainSummaryOutputData):
            text = (
                f"{self.subject} 승객 {output.count}명 중 {output.survivor_count}명이 생존했습니다. "
                f"생존율은 {output.survival_rate:.2f}%이고 테스트 승객은 {output.test_count}명입니다."
            )
            data = asdict(output)
        else:
            text = f"검색 결과 {output.total}명 중 {output.page}페이지에 {len(output.rows)}명이 있습니다."
            if not output.rows:
                text = "이 페이지에 표시할 승객이 없습니다."
            data = output.model_dump(mode="json")
        self.result = AgentResult("titanic", self.intent, "success", text, data)

    def present_failure(self, code: str, message: str) -> None:
        self.result = AgentResult("titanic", self.intent, "failure", message, {"code": code})

    def present_progress(self, step: str) -> None:
        pass

    def present_summary(self, data: TrainSummaryOutputData) -> ChatOutputData:
        self.present_success(data)
        assert self.result is not None
        return ChatOutputData(text=self.result.text)

    def present_page(self, data: TrainPage) -> ChatOutputData:
        self.present_success(data)
        lines = [f"검색 결과 {data.total}명 · {data.page}페이지"]
        lines.extend(f"{row['PassengerId']}번 {row['Name']}" for row in data.rows)
        if not data.rows:
            lines.append("이 페이지에 표시할 승객이 없습니다.")
        return ChatOutputData(text="\n".join(lines))
