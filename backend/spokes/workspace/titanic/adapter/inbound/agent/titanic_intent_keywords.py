from dataclasses import dataclass


@dataclass(frozen=True)
class Intent:
    name: str
    priority: int
    keywords: frozenset[str]


TITANIC_INTENTS = (
    Intent("STATISTICS", 1, frozenset({
        "통계", "분석", "평균", "비율", "분포", "비교", "집계", "중요", "생존율", "사망률",
    })),
    Intent("PASSENGER_SEARCH", 2, frozenset({
        "승객", "탑승자", "누구", "찾다", "조회", "몇", "남자", "여자", "나이", "등급",
        "1등석", "2등석", "3등석",
    })),
)


def classify(request: str) -> Intent | None:
    def score(intent: Intent) -> tuple[int, int]:
        return sum(word in request for word in intent.keywords), -intent.priority

    best = max(TITANIC_INTENTS, key=score)
    return best if score(best)[0] else None
