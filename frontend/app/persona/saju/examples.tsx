import { useState } from "react";
import { Button } from "@/components/ui/button";

export const examples = [
  { date: "2000-01-07", time: "10:00", pillars: ["己卯", "丁丑", "甲子", "己巳"], counts: [2, 2, 3, 0, 1], stem: "갑목(甲)", stars: "정재 · 상관 · 일간 · 정재", annual: "상관 · 정재", focus: "아이디어를 구체적인 계획으로 옮겨 보세요." },
  { date: "2000-01-07", time: "12:00", pillars: ["己卯", "丁丑", "甲子", "庚午"], counts: [2, 2, 2, 1, 1], stem: "갑목(甲)", stars: "정재 · 상관 · 일간 · 편관", annual: "상관 · 정재", focus: "새로운 제안에 실행 기한을 함께 적어 보세요." },
  { date: "2000-01-08", time: "12:00", pillars: ["己卯", "丁丑", "乙丑", "壬午"], counts: [2, 2, 3, 0, 1], stem: "을목(乙)", stars: "편재 · 식신 · 일간 · 정인", annual: "식신 · 편재", focus: "작은 실험으로 새로운 관심사를 탐색해 보세요." },
];

type Sample = (typeof examples)[number];

async function request<T>(path: string, body: object): Promise<T> {
  const response = await fetch("/api/persona/saju/" + path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Persona API");
  return response.json();
}

export function SamplePicker({ sample, onSelect }: { sample: Sample; onSelect: (value: Sample) => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  return (
    <>
      <p>가상의 양력 생년월일시를 선택하세요. 앞의 두 예시는 생시만, 뒤의 두 예시는 날짜만 다릅니다. 선택한 예시는 05와 08에 함께 적용됩니다.</p>
      <div role="group" aria-label="양력 생년월일시 예시" className="flex flex-wrap gap-2">
        {examples.map(item => (
          <Button key={item.date + item.time} aria-pressed={sample === item} variant={sample === item ? "default" : "outline"}
            disabled={pending} onClick={() => { setError(false); onSelect(item); }}>{item.date} · {item.time}</Button>
        ))}
      </div>
      <form key={sample.date + sample.time} className="space-y-3 rounded-2xl border p-4" onSubmit={async event => {
        event.preventDefault();
        if (pending) return;
        const form = new FormData(event.currentTarget);
        setPending(true);
        setError(false);
        try {
          onSelect(await request<Sample>("analyze", Object.fromEntries(form)));
        } catch {
          setError(true);
        } finally {
          setPending(false);
        }
      }}>
        <p className="font-semibold">가상 생년월일시 직접 입력</p>
        <fieldset disabled={pending} className="flex min-w-0 flex-wrap items-end gap-3">
          <label className="grid gap-1">양력 생년월일
            <input className="h-10 rounded-lg border bg-background px-3" name="date" type="date" defaultValue={sample.date} min="1970-01-01" max="2020-12-31" required />
          </label>
          <label className="grid gap-1">생시
            <input className="h-10 rounded-lg border bg-background px-3" name="time" type="time" defaultValue={sample.time} required />
          </label>
          <Button type="submit">{pending ? "계산 중…" : "만세력 계산"}</Button>
        </fieldset>
        <p className="text-muted-foreground">1970~2020년 · 한국 표준시 기준으로 자정에 날짜가 바뀝니다. 출생지와 서머타임 보정은 생략합니다.</p>
        {error && <p role="alert">계산하지 못했습니다. 날짜와 Persona API 연결을 확인하세요. 이전 결과를 유지합니다.</p>}
      </form>
      <p className="text-muted-foreground" aria-live="polite">선택한 입력 · {sample.date} {sample.time} (한국 표준시) · 일간 {sample.stem}</p>
    </>
  );
}

const elements = ["목 木", "화 火", "토 土", "금 金", "수 水"];

export function Analysis({ sample, annual }: { sample: Sample; annual?: boolean }) {
  if (annual) {
    return (
      <>
        <p>세운은 태어난 날의 일간과 해당 연도의 간지를 비교하는 전통 해석 규칙입니다. 여기서는 2027년 입춘 이후의 정미년(丁未年)을 예로 사용합니다.</p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            ["01 일간 추출", sample.stem, sample.date + " · " + sample.time],
            ["02 정미년 분해", "丁火 · 未土", "천간 정화와 미토의 본기 기토(己)를 비교 대상으로 선택합니다."],
            ["03 십성 판정", sample.annual, "일간과 정화·기토의 오행 관계와 음양을 비교해 두 십성을 정합니다."],
          ].map(([label, value, note]) => (
            <li key={label} className="rounded-2xl border bg-muted p-4">
              <p className="text-muted-foreground">{label}</p><p className="my-2 text-lg font-semibold">{value}</p><p>{note}</p>
            </li>
          ))}
        </ol>
        <p>05에서 생시만 바꾸면 시주가 달라져도 일간은 같습니다. 날짜를 하루 옮겼을 때 세운의 십성이 어떻게 바뀌는지 비교하세요.</p>
      </>
    );
  }

  return (
    <div className="space-y-5" aria-live="polite">
      <h3 className="text-base font-semibold">4주 8자 · 위는 천간, 아래는 지지</h3>
      <dl className="grid grid-cols-4 gap-2">
        {["연주", "월주", "일주", "시주"].map((name, i) => (
          <div key={name} className="rounded-2xl border bg-muted py-3 text-center">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="mt-2 space-y-2 font-serif text-2xl sm:text-3xl">
              <span className={i === 2 ? "block font-bold text-primary" : "block"}>{sample.pillars[i][0]}</span>
              <span className="block">{sample.pillars[i][1]}</span>
            </dd>
          </div>
        ))}
      </dl>
      <h3 className="text-base font-semibold">오행 분포 · 8글자 기준</h3>
      <dl className="space-y-2">
        {elements.map((name, i) => (
          <div key={name} className="flex items-center gap-3">
            <dt className="w-12">{name}</dt>
            <dd className="flex flex-1 items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary" style={{ width: sample.counts[i] * 12.5 + "%" }} />
              </div>
              {sample.counts[i]}개
            </dd>
          </div>
        ))}
      </dl>
      <p><strong>천간의 십성</strong> · {sample.stars}</p>
      <p className="text-muted-foreground">연주부터 시주까지 순서대로 표시했습니다. 일간은 비교의 기준이며, 나머지 세 천간과의 관계를 십성으로 읽습니다.</p>
    </div>
  );
}

const monthly = ["올해의 관심사 적기", "작은 목표 고르기", "첫 시도 기록하기", "동료 의견 듣기", "습관 점검하기", "상반기 돌아보기", "휴식 일정 잡기", "새 기술 익히기", "작은 결과 공유하기", "지출 기록 살피기", "고마운 사람에게 연락하기", "한 해의 변화 정리하기"];

export function Report({ sample }: { sample: Sample }) {
  const mock = {
    overview: sample.focus,
    career: "진행 중인 일에서 이번 주에 완성할 부분을 한 가지 골라 보세요.",
    money: "새 계획에 필요한 비용을 먼저 기록해 보세요.",
    relationships: "가까운 사람과 서로의 계획을 이야기해 보세요.",
    monthly,
  };
  const [generated, setGenerated] = useState<typeof mock | null>(null);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const report = generated ?? mock;

  return (
    <section className="space-y-3 rounded-2xl border bg-muted p-4">
      <h3 className="text-lg font-semibold">2027년 신년운세 리포트 · {generated ? "Gemini" : "Mock"}</h3>
      <p>가상 예시 · {sample.stem} · {sample.annual}</p>
      <p className="text-muted-foreground">{generated ? "Gemini가 생성한 자기 탐색용 문구입니다." : "미리 작성한 연습용 문구입니다."} 실제 미래를 예측하지 않습니다.</p>
      <form className="space-y-3" onSubmit={async event => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setStatus("");
        try {
          const data = await request<typeof mock | null>("report", {
            date: sample.date, time: sample.time, fictional_adult_practice: true,
          });
          setGenerated(data);
          if (!data) setStatus("무료 모델을 사용할 수 없어 Mock 예시로 표시합니다.");
        } catch {
          setStatus("Persona API에 연결하지 못했습니다. 기존 리포트를 유지합니다.");
        } finally {
          setPending(false);
        }
      }}>
        <label className="flex items-start gap-2">
          <input required type="checkbox" className="mt-1" disabled={pending} />
          만 18세 이상이며 가상 데이터를 사용했습니다. 오행 분포와 십성만 Gemini에 전송합니다.
        </label>
        <Button disabled={pending} type="submit">{pending ? "생성 중…" : "Gemini 해석 요청"}</Button>
        <p role="status">{status}</p>
      </form>
      <dl className="grid gap-3 sm:grid-cols-2">
        {[["총운", report.overview], ["직업운", report.career], ["재물운", report.money], ["인간관계운", report.relationships]].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-card p-3"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <details>
        <summary className="cursor-pointer font-semibold">월별 운세 · 1월~12월</summary>
        <ol className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {report.monthly.map((item, i) => <li key={i}>{i + 1}월 · {item}</li>)}
        </ol>
      </details>
      <details>
        <summary className="cursor-pointer font-semibold">JSON 응답 예시</summary>
        <pre className="mt-2 whitespace-pre-wrap break-all rounded-2xl bg-neutral-900 p-3 text-xs leading-5 text-neutral-100">{JSON.stringify(report, null, 2)}</pre>
      </details>
    </section>
  );
}
