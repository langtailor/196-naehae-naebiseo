import heapq
import random
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.optimize import Bounds, LinearConstraint, milp

from ..dtos.allocation_input_dto import AllocationParams
from ..dtos.allocation_output_dto import AllocationResult, DistrictAllocation
from ..services.allocation_service import AllocationService

MERGE_PATH = Path(__file__).resolve().parents[2] / "adapter" / "outbound" / "data" / "derived_data" / "_merge.csv"
# 가중치 배분: 인구 대비 발생률 40%, CCTV 부족도 30%, 인구수 20%, 검거율 보완 필요도 10% (05 실습의 가정)
DEMAND_WEIGHTS = {"crime_per_10k": 0.4, "cctv_shortage": 0.3, "population": 0.2, "arrest_gap": 0.1}


class SeoulService:
    """검거율 효과 모델: 검거율 = a + b·ln(인구 1천 명당 CCTV).

    25개 구 데이터로 b를 추정하고, CCTV를 x대 더하면 구의 검거율이 b·ln((c + x) / c)만큼 오른다고 본다.
    목표는 예상 검거 건수의 합(= 서울 전체 예상 검거율)을 가장 크게 만드는 것이다.
    """

    def __init__(self):
        self._allocation_service = AllocationService()

    def allocate(self, params: AllocationParams) -> AllocationResult:
        request = self._allocation_service.create_request(params)
        frame = pd.read_csv(MERGE_PATH)
        cctv = frame["cctv_count"].to_numpy(dtype=float)
        crime = frame["범죄"].to_numpy(dtype=float)
        arrest = frame["검거"].to_numpy(dtype=float)
        population = frame["population"].to_numpy(dtype=float)
        rate = arrest / crime
        slope = np.polyfit(np.log(cctv / population * 1000), rate, 1)[0]

        def gain(index: int, added: int) -> float:
            # 구 하나에 added 대를 더했을 때 늘어나는 예상 검거 건수
            return crime[index] * slope * np.log((cctv[index] + added) / cctv[index])

        def marginal(index: int, added: int) -> float:
            return gain(index, added + 1) - gain(index, added)

        def fitness(added: list[int]) -> float:
            return sum(gain(i, x) for i, x in enumerate(added))

        size, total, low, high = len(frame), request.total, request.minimum, request.maximum
        strategies = {
            "equal": lambda: self._share([1.0] * size, total, low, high),
            "proportional": lambda: self._share(list(crime), total, low, high),
            "weighted": lambda: self._share(self._demand(cctv, crime, rate, population), total, low, high),
            "greedy": lambda: self._greedy(size, total, low, high, marginal),
            "integer_programming": lambda: self._integer_programming(size, total, low, high, marginal),
            "genetic": lambda: self._genetic(size, total, low, high, fitness),
        }
        added = strategies[request.strategy]()

        expected = rate + np.array([gain(i, x) for i, x in enumerate(added)]) / crime
        return AllocationResult(
            year=request.year,
            total=request.total,
            minimum=request.minimum,
            maximum=request.maximum,
            strategy=request.strategy,
            current_arrest_rate=round(arrest.sum() / crime.sum() * 100, 2),
            expected_arrest_rate=round((arrest.sum() + fitness(added)) / crime.sum() * 100, 2),
            districts=[
                DistrictAllocation(
                    district=frame["district"][i],
                    current_cctv=int(cctv[i]),
                    added_cctv=added[i],
                    current_arrest_rate=round(rate[i] * 100, 2),
                    expected_arrest_rate=round(expected[i] * 100, 2),
                )
                for i in range(size)
            ],
        )

    @staticmethod
    def _demand(cctv, crime, rate, population) -> list[float]:
        def scale(values):
            values = np.asarray(values, dtype=float)
            return (values - values.min()) / (values.max() - values.min())

        score = (
            DEMAND_WEIGHTS["crime_per_10k"] * scale(crime / population)
            + DEMAND_WEIGHTS["cctv_shortage"] * (1 - scale(cctv / population))
            + DEMAND_WEIGHTS["population"] * scale(population)
            + DEMAND_WEIGHTS["arrest_gap"] * (1 - scale(rate))
        )
        # 점수가 0인 구도 최소 대수 위로 조금은 받을 수 있게 작은 값을 더한다
        return list(score + 0.01)

    @staticmethod
    def _share(weights: list[float], total: int, low: int, high: int) -> list[int]:
        # 최소 대수를 먼저 주고, 남은 대수는 한 대씩 '가중치 ÷ (받은 대수 + 1)'이 가장 큰 구에 준다
        added = [low] * len(weights)
        heap = [(-weight, i) for i, weight in enumerate(weights) if low < high]
        heapq.heapify(heap)
        for _ in range(total - low * len(weights)):
            _, i = heapq.heappop(heap)
            added[i] += 1
            if added[i] < high:
                heapq.heappush(heap, (-weights[i] / (added[i] - low + 1), i))
        return added

    @staticmethod
    def _greedy(size: int, total: int, low: int, high: int, marginal) -> list[int]:
        # 한 대를 더했을 때 예상 검거가 가장 많이 느는 구에 한 대씩 준다
        added = [low] * size
        heap = [(-marginal(i, low), i) for i in range(size) if low < high]
        heapq.heapify(heap)
        for _ in range(total - low * size):
            _, i = heapq.heappop(heap)
            added[i] += 1
            if added[i] < high:
                heapq.heappush(heap, (-marginal(i, added[i]), i))
        return added

    @staticmethod
    def _integer_programming(size: int, total: int, low: int, high: int, marginal) -> list[int]:
        # 구 i의 k번째 추가 CCTV를 0/1 변수로 두고, 한계 효과의 합을 최대화한다
        units = high - low
        remaining = total - low * size
        if units == 0 or remaining == 0:
            return [low] * size
        values = np.array([marginal(i, low + k) for i in range(size) for k in range(units)])
        result = milp(
            c=-values,
            constraints=LinearConstraint(np.ones((1, values.size)), remaining, remaining),
            integrality=np.ones(values.size),
            bounds=Bounds(0, 1),
        )
        if not result.success:
            raise ValueError("정수계획법으로 배분안을 찾지 못했습니다.")
        chosen = np.round(result.x).reshape(size, units)
        return [low + int(row.sum()) for row in chosen]

    @staticmethod
    def _genetic(size: int, total: int, low: int, high: int, fitness) -> list[int]:
        rng = random.Random(42)

        def repair(added: list[int]) -> list[int]:
            added = [min(max(x, low), high) for x in added]
            while (diff := total - sum(added)) != 0:
                step = 1 if diff > 0 else -1
                candidates = [i for i, x in enumerate(added) if low <= x + step <= high]
                added[rng.choice(candidates)] += step
            return added

        def random_plan() -> list[int]:
            return repair([rng.randint(low, high) for _ in range(size)])

        population = [random_plan() for _ in range(40)]
        for _ in range(150):
            population.sort(key=fitness, reverse=True)
            parents = population[:10]
            children = []
            while len(children) < 30:
                mother, father = rng.sample(parents, 2)
                child = [rng.choice(pair) for pair in zip(mother, father)]
                # 돌연변이: 한 구에서 몇 대를 떼어 다른 구로 옮긴다
                for _ in range(rng.randint(0, 3)):
                    source, target = rng.sample(range(size), 2)
                    moved = rng.randint(1, max(1, total // size // 4))
                    child[source] -= moved
                    child[target] += moved
                children.append(repair(child))
            population = parents + children
        return max(population, key=fitness)
