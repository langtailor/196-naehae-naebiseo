import { ArrowDown, Braces, CalendarDays, FileText, Network, Sparkles, Workflow } from "lucide-react";

const pipeline = [
  { icon: CalendarDays, title: "Frontend · Next.js", task: "양력 생년월일과 생시 입력" },
  { icon: Workflow, title: "Backend · FastAPI", task: "만세력 계산 및 데이터 전처리" },
  { icon: Network, title: "Rule Engine", task: "사주팔자 · 오행 · 십성 · 2027년 세운 분석" },
  { icon: Braces, title: "JSON", task: "계산 결과를 구조화된 사주 분석 데이터로 정리" },
  { icon: Sparkles, title: "Gemini API · Free Tier", task: "규칙으로 계산한 결과를 자연어로 해석" },
  { icon: FileText, title: "2027년 신년운세 리포트", task: "총운 · 직업운 · 재물운 · 인간관계운 · 월별 운세" },
];

const stack = [
  ["Frontend", "Next.js, TypeScript"], ["Backend", "Python, FastAPI"],
  ["Algorithm", "Rule-based Algorithm"], ["Knowledge Base", "JSON"],
  ["LLM", "Gemini API 무료 티어"], ["디자인 패턴", "Adapter, Builder, Strategy, Facade"], ["배포", "Vercel · PWA"],
];

export function ProgramFlow() {
  return (
    <>
      <p>같은 날 태어나도 생시가 다르면 어떤 글자가 바뀔까요? 02에서 가상 생년월일시를 선택하고 05에서 사주팔자를 비교한 뒤 08에서 리포트를 확인하고 09에서 홈 화면에 설치해 보세요. 이 화면은 가상 생년월일시로 전통 명리 규칙과 AI의 역할을 구분하는 실습입니다.</p>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-2xl border p-4">
          <h3 className="mb-4 text-base font-semibold">프로그램 실행 흐름</h3>
          <ol>
            {pipeline.map(({ icon: Icon, title, task }, index) => (
              <li key={title}>
                {index > 0 && <ArrowDown aria-hidden className="mx-auto my-1 size-4 text-muted-foreground" />}
                <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
                  <Icon aria-hidden className="size-5 shrink-0 text-primary" />
                  <div><strong>{title}</strong><p className="text-muted-foreground">{task}</p></div>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="self-start rounded-2xl border p-4">
          <h3 className="mb-2 text-base font-semibold">최종 기술 스택</h3>
          <dl className="divide-y">
            {stack.map(([term, value]) => (
              <div key={term} className="flex flex-wrap justify-between gap-x-3 py-3">
                <dt className="text-muted-foreground">{term}</dt><dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}

const lessons = {
  calendar: {
    intro: "만세력으로 양력 날짜와 시간을 연·월·일·시의 간지로 변환합니다. 예시에서는 한국 표준시를 사용하며 출생지에 따른 시각 보정은 생략합니다.",
    rows: [
      ["입력 검증", "달력에 존재하는 날짜와 24시간제 시각인지 확인합니다. 생시를 모르면 임의로 채우지 않습니다."],
      ["연주와 월주", "입춘과 절입 시각을 기준으로 연도와 달을 구분합니다. 예를 들어 2000년 1월 7일은 입춘 전이므로 기묘년입니다."],
      ["일주와 시주", "일진으로 일주를 찾고, 일간과 생시로 시주를 정합니다. 같은 날 오전 10시는 사시, 정오는 오시입니다."],
      ["전처리 결과", "연주부터 시주까지 순서를 고정하고 각 기둥을 천간과 지지로 나눕니다. 네 쌍이 모이면 여덟 글자가 됩니다."],
    ],
  },
  rules: {
    intro: "각 글자의 음양과 오행을 JSON 지식 베이스에 저장합니다. 예시에서는 지지 하나를 대표 오행 하나로 세고, 지장간을 따로 가중하지 않습니다.",
    rows: [
      ["천간 · 오행", "목 甲乙 · 화 丙丁 · 토 戊己 · 금 庚辛 · 수 壬癸. 각 쌍에서 앞은 양, 뒤는 음입니다."],
      ["지지 · 오행", "목 寅卯 · 화 巳午 · 토 辰戌丑未 · 금 申酉 · 수 亥子"],
      ["일간 찾기", "일주의 첫 글자가 일간입니다. 갑자(甲子)라면 갑목(甲木)이 십성 판단의 기준입니다."],
      ["십성 판정", "일간과 상대 글자의 오행 관계를 찾고 음양이 같은지 비교합니다. 갑목이 생하는 화 중 병화는 식신, 정화는 상관입니다."],
    ],
  },
  architecture: {
    intro: "분석과 해석을 분리한 REST API 설계 예시입니다. 브라우저는 FastAPI에만 요청하고 Gemini 키는 서버에서 관리합니다.",
    rows: [
      ["Next.js → FastAPI", "POST /saju/analyze 요청에 양력 날짜와 생시를 담습니다. 한국 표준시와 2027년 세운을 기준으로 계산합니다."],
      ["FastAPI → Rule Engine", "날짜를 검증하고 만세력에서 간지를 얻습니다. 규칙 엔진이 오행 분포, 십성, 세운을 계산합니다."],
      ["FastAPI → Gemini 또는 Mock", "POST /saju/report 단계에서는 원본 생년월일시를 빼고 해석에 필요한 분석 결과만 전달합니다."],
      ["JSON → Next.js", "서버가 응답 구조를 검증한 뒤 총운과 세부 운세를 화면에 전달합니다. 응답 출처도 함께 표시합니다."],
    ],
  },
  patterns: {
    intro: "계산 규칙은 유지하면서 만세력 제공자나 해석 모델을 바꿀 수 있도록 네 가지 역할을 나눕니다.",
    rows: [
      ["Adapter", "만세력마다 다른 응답을 연주·월주·일주·시주 형식으로 통일합니다."],
      ["Builder", "오행 분포와 십성, 2027년 세운을 해석용 요청 객체로 묶습니다."],
      ["Strategy", "무료 모델을 사용할 수 있으면 Gemini를, 사용할 수 없거나 한도를 넘으면 Mock을 선택합니다."],
      ["Facade", "SajuService가 입력 검증, 만세력 변환, 규칙 분석, 리포트 생성을 순서대로 호출합니다."],
    ],
  },
};

export function Lesson({ topic }: { topic: keyof typeof lessons }) {
  const { intro, rows } = lessons[topic];
  return (
    <>
      <p>{intro}</p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(([term, text]) => (
          <div key={term} className="rounded-2xl border bg-muted p-4">
            <dt className="font-semibold">{term}</dt>
            <dd className="mt-2 text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function GeminiGuide() {
  return (
    <>
      <h3 className="text-base font-semibold">Gemini API 실습 준비</h3>
      <p><a className="font-semibold underline underline-offset-4" href="https://aistudio.google.com/api-keys?utm_source=chatgpt.com" target="_blank" rel="noopener noreferrer">Google AI Studio ↗</a>에서 키를 발급받고 FastAPI 서버에 환경변수를 설정합니다. 키는 브라우저와 저장소에 노출하지 마세요.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {[["무료 프로젝트의 모델 ID", "GEMINI_FREE_MODEL=무료_모델_ID"], ["서버 환경변수", "GEMINI_API_KEY=발급받은_API_KEY"]].map(([label, code]) => (
          <div key={label} className="min-w-0 rounded-2xl bg-neutral-900 p-4 text-neutral-100">
            <p className="mb-2 text-xs text-neutral-300">{label}</p><code className="break-all">{code}</code>
          </div>
        ))}
      </div>
      <p>학생은 <a className="underline" href="https://ai.google.dev/gemini-api/docs/pricing">무료 티어</a>가 있는 모델만 사용하고 유료 결제를 활성화하지 않습니다. 무료 서비스의 데이터 이용 조건을 고려해 가상 생년월일시만 사용하세요. 무료 한도는 모델과 프로젝트에 따라 다릅니다. 한도를 넘거나 무료 API를 쓸 수 없으면 Mock Strategy로 계속합니다.</p>
      <h3 className="text-base font-semibold">프롬프트 설계</h3>
      <blockquote className="rounded-2xl border p-4">입력된 오행과 십성을 다시 계산하지 말고 2027년의 주제를 일상에서 시도할 행동으로 풀어 주세요. 미래를 단정하지 말고 총운, 직업운, 재물운, 인간관계운과 12개월의 제안을 JSON으로 반환하세요.</blockquote>
    </>
  );
}
