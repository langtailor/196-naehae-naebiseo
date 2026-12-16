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
          <div role="math" aria-label="25개 자치구의 기대 범죄 감소 효과 합계 최대화" className="my-5 text-center font-serif text-lg sm:text-xl">
            Maximize　<DistrictSum /> 𝑓<sub>𝑖</sub>(𝑥<sub>𝑖</sub>)
          </div>
          <p>𝑓<sub>𝑖</sub>(𝑥<sub>𝑖</sub>)는 𝑖번째 자치구에 CCTV를 𝑥<sub>𝑖</sub>대 추가했을 때 기대하는 범죄 감소 효과입니다.</p>
        </div>
        <p>범죄·CCTV·인구 자료 세 가지를 한 해 기준으로 비교하는 것만으로는 CCTV의 범죄 감소 효과를 신뢰성 있게 추정하기 어렵습니다.
          첫 실습에서는 <strong>치안 수요 충족도</strong>를 최대화합니다. 이후 여러 해의 자료로 설치 효과를 검증한 뒤 범죄 감소 효과를 최대화하는 모델로 확장합니다.</p>
      </section>
    </div>
  );
}
