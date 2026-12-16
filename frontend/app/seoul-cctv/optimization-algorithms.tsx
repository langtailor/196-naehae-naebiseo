import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const algorithms = [
  ["Equal Allocation", "균등 배분", "초급"],
  ["Proportional Allocation", "인구 및 지표 비례 배분", "초급"],
  ["Weighted Allocation", "복합 가중치 배분", "초급"],
  ["Greedy Algorithm", "추정되는 추가 효과가 가장 큰 곳부터 배분", "중급"],
  ["Integer Programming", "정수 단위의 제약조건 기반 최적화", "중급"],
  ["Genetic Algorithm", "복수의 목적을 고려한 탐색", "고급"],
];

function DistrictSum() {
  return (
    <span className="inline-flex flex-col items-center align-middle text-xs leading-tight">
      <span>25</span>
      <span className="text-3xl leading-none">∑</span>
      <span>i = 1</span>
    </span>
  );
}

export function OptimizationAlgorithms() {
  return (
    <div className="space-y-6 text-sm leading-6 break-keep">
      <div className="overflow-hidden rounded-2xl border">
        <Table aria-label="최적화 알고리즘 비교" className="table-fixed text-xs sm:text-sm">
          <TableHeader className="bg-secondary">
            <TableRow>
              <TableHead className="w-[36%]">알고리즘</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-16 sm:w-28">난이도</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {algorithms.map(([name, description, level]) => (
              <TableRow key={name}>
                <TableCell className="py-3 font-medium whitespace-normal [overflow-wrap:anywhere]">{name}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">{description}</TableCell>
                <TableCell>{level}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="space-y-1">
        <p className="font-semibold">이번 수업의 핵심 알고리즘으로 정수계획법(Integer Programming)을 추천합니다.</p>
        <p>CCTV는 한 대씩 설치해야 하고, 전체 1,000대와 자치구별 배분 한도를 동시에 지켜야 하기 때문입니다.</p>
      </div>
      <section className="space-y-4 border-t pt-6">
        <h3 className="text-lg font-semibold">수학적 최적화 모델</h3>
        <p>서울시 25개 자치구에 추가로 설치할 CCTV 대수를 각각 𝑥₁, 𝑥₂, …, 𝑥₂₅로 정의합니다.</p>
        <div className="rounded-2xl border bg-muted p-4">
          <h4 className="font-semibold">제약조건</h4>
          <div role="math" aria-label="25개 자치구에 배분하는 수량의 합은 1,000대" className="my-5 text-center font-serif text-xl">
            <DistrictSum /> 𝑥<sub>𝑖</sub> = 1000
          </div>
          <div role="math" aria-label="각 자치구에는 10대 이상 150대 이하의 정수를 배분" className="mb-3 text-center font-serif text-lg sm:text-xl">
            10 ≤ 𝑥<sub>𝑖</sub> ≤ 150,　𝑥<sub>𝑖</sub> ∈ ℤ
          </div>
        </div>
        <div className="rounded-2xl border bg-muted p-4">
          <h4 className="font-semibold">목적함수</h4>
          <div role="math" aria-label="25개 자치구의 가중 치안 수요 충족도 합계 최대화" className="my-5 text-center font-serif text-lg sm:text-xl">
            Maximize　<DistrictSum /> 𝑓<sub>𝑖</sub>(𝑥<sub>𝑖</sub>)
          </div>
          <p>실습에서는 𝑓<sub>𝑖</sub>(𝑥<sub>𝑖</sub>)를 05의 구별 치안 수요 점수에 추가 설치 대수를 곱한 값으로 둡니다.</p>
        </div>
        <p>이 기준에서는 25개 구에 10대씩 먼저 배분하고 남은 750대를 수요 점수가 높은 구부터 150대 한도까지 채우면 됩니다. 이 점수는 배분 우선순위를 나타냅니다. 실제 범죄 감소 효과는 별도의 검증이 필요합니다.</p>
      </section>
    </div>
  );
}
