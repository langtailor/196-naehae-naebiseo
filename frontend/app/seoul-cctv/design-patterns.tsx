import Image from "next/image";
import { ArrowDown, CodeXml } from "lucide-react";
import seoulHero from "@/assets/seoul-cctv-hero-pixel.png";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const patterns = [
  ["Strategy", "CCTV 배분 알고리즘 교체", "필수"],
  ["Builder", "예산, 설치 대수, 가중치, 제약조건 구성", "필수"],
  ["Chain of Responsibility", "배분 조건의 단계별 검증", "추천"],
  ["Facade", "전체 분석 및 최적화 과정 제어", "추천"],
  ["Template Method", "배분 알고리즘의 공통 실행 절차", "추천"],
  ["Command", "배분 시뮬레이션 실행 및 이력 관리", "확장"],
];

const flow = [
  { title: "사용자 질문", detail: "“CCTV 1,000대로 범죄율을 최대한 낮추려면?”" },
  { title: "Builder", detail: "설치 대수 · 목표 · 최소 및 최대 배분량", color: "bg-[#e8effc] text-slate-950" },
  { title: "Facade — SeoulService", detail: "전체 의사결정 과정 제어" },
  {
    title: "Strategy", detail: "배분 및 최적화 알고리즘 선택", color: "bg-[#e8effc] text-slate-950",
    options: ["균등 배분", "가중치 배분", "탐욕 알고리즘", "정수계획법"],
  },
  { title: "Chain of Responsibility", detail: "총량 검증 → 지역별 제약 검증 → 형평성 검증" },
  { title: "최적화 결과", detail: "25개 자치구별 신규 CCTV 배분안", color: "bg-[#e4f4eb] text-slate-950" },
];

const example = `request = (
    AllocationBuilder()
    .set_year(2027)
    .set_total_cctv(1000)
    .set_minimum_per_district(10)
    .set_maximum_per_district(150)
    .set_objective("minimize_crime_rate")
    .build()
)`;

export function DesignPatterns() {
  return (
    <div className="space-y-8 break-keep">
      <div className="overflow-hidden rounded-2xl border">
        <Table aria-label="추천 디자인 패턴" className="table-fixed text-xs sm:text-sm">
          <TableHeader className="bg-secondary">
            <TableRow>
              <TableHead className="w-[36%]">디자인 패턴</TableHead>
              <TableHead>적용 대상</TableHead>
              <TableHead className="w-16 sm:w-28">우선순위</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patterns.map(([name, target, priority]) => (
              <TableRow key={name}>
                <TableCell className="py-3 font-medium whitespace-normal [overflow-wrap:anywhere]">{name}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">{target}</TableCell>
                <TableCell>{priority}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <section>
        <h3 className="mb-3 text-lg font-semibold">디자인 패턴 결합 구조</h3>
        <ol className="rounded-2xl border bg-muted p-3 text-center sm:p-4">
          {flow.map(({ title, detail, color, options }, index) => (
            <li key={title}>
              {index > 0 && <ArrowDown aria-hidden className="mx-auto my-3 size-4 text-muted-foreground" />}
              <div className={`rounded-2xl p-3 ${color ?? "border bg-card"}`}>
                <h4 className="font-semibold">{title}</h4>
                <p className="mt-1 text-sm opacity-75">{detail}</p>
                {options && (
                  <ul className="mt-3 grid gap-2 text-sm min-[375px]:grid-cols-2">
                    {options.map(option => <li key={option} className="rounded-2xl bg-white p-2">{option}</li>)}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3 text-sm leading-6">
        <h3 className="text-lg font-semibold">Builder 패턴 적용 예시</h3>
        <p>사용자의 질문을 프로그램이 계산할 수 있는 조건으로 변환합니다.</p>
        <div className="rounded-2xl bg-neutral-800 p-4 text-neutral-100 dark:bg-neutral-700">
          <div className="mb-3 flex items-center gap-2"><CodeXml aria-hidden className="size-4" />Python</div>
          <pre className="overflow-x-auto text-xs leading-6 sm:text-sm"><code>{example}</code></pre>
        </div>
        <p>사용자는 다음과 같이 배분 조건을 요청할 수 있습니다.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>CCTV 1,000대를 배분해 줘.</li>
          <li>모든 자치구에 최소 10대씩 배분해 줘.</li>
          <li>특정 자치구에 전체 물량의 15%를 초과해 배분하지 마.</li>
          <li>치안 수요와 지역 간 형평성을 동시에 고려해 줘.</li>
        </ul>
        <p>Builder는 여러 조건을 하나의 요청 객체로 묶습니다. 예시에서는 전체 1,000대의 15%인 150대를 자치구별 상한으로 설정합니다.</p>
      </section>

      <section className="space-y-4 text-sm leading-6">
        <h3 className="text-lg font-semibold">서울 CCTV 배분에서 AI 의사결정 에이전트까지</h3>
        <div className="rounded-2xl border bg-muted p-4">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Image src={seoulHero} alt="" sizes="100px" className="h-[75px] w-[100px] shrink-0 rounded-2xl object-cover object-right" />
            <div>
              <h4 className="text-base font-semibold">Seoul — 자원 배분 최적화</h4>
              <p className="text-muted-foreground">Strategy · Builder · Chain of Responsibility · Facade</p>
              <p>총량과 자치구별 한도를 지키면서 배분 목표에 가장 잘 맞는 안을 찾습니다.</p>
            </div>
          </div>
          <ArrowDown aria-hidden className="mx-auto my-4 size-4 text-muted-foreground" />
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Image src="/logo/langkeep_education_hero.png" alt="" width={100} height={75} className="h-[75px] w-[100px] shrink-0 rounded-2xl object-cover" />
            <div>
              <h4 className="text-base font-semibold">AI Agent — 자연어 기반 의사결정</h4>
              <p className="text-muted-foreground">Command · Builder · Strategy · Facade</p>
              <p>사용자의 자연어 질문을 실행 가능한 분석 요청으로 바꿉니다.</p>
            </div>
          </div>
        </div>
        <p>이번 수업에서는 <strong>Builder 패턴을 새로운 핵심 디자인 패턴으로 추천합니다.</strong></p>
        <p>향후 LLM을 연결하면 “모든 구에 최소 10대씩 배분해 줘”라는 질문에서 배분 조건을 추출할 수 있습니다.
          Builder로 조건을 하나의 요청으로 묶고, Strategy로 적합한 최적화 알고리즘을 실행한 뒤 배분안을 사용자에게 돌려주는 AI 의사결정 에이전트로 확장할 수 있습니다.</p>
      </section>
    </div>
  );
}
