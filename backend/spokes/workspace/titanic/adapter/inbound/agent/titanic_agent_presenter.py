from ....domain.entities.processing_model import TrainPage
from ....use_cases.dtos.titanic_output_data import ChatOutputData, TrainSummaryOutputData
from ....use_cases.ports.extract_output_port import ExtractOutputPort


class TitanicAgentPresenter(ExtractOutputPort[ChatOutputData, ChatOutputData]):
    """허브에는 전체 CSV 행 대신 대화에 필요한 정보만 보낸다."""

    def present_summary(self, data: TrainSummaryOutputData) -> ChatOutputData:
        return ChatOutputData(text=(
            f"학습 승객 {data.count}명 중 {data.survivor_count}명이 생존했습니다. "
            f"생존율은 {data.survival_rate:.2f}%이고 테스트 승객은 {data.test_count}명입니다."
        ))

    def present_page(self, data: TrainPage) -> ChatOutputData:
        lines = [f"검색 결과 {data.total}명 · {data.page}페이지"]
        lines.extend(f"{row['PassengerId']}번 {row['Name']}" for row in data.rows)
        if not data.rows:
            lines.append("이 페이지에 표시할 승객이 없습니다.")
        return ChatOutputData(text="\n".join(lines))
