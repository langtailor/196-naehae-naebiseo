"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import titanicHero from "@/assets/titanic-hero-pixel.png";

const PROJECT_STEPS = [
  { number: "01", title: "데이터 탐색" },
  { number: "02", title: "전처리" },
  { number: "03", title: "모델 학습" },
  { number: "04", title: "생존 예측" },
] as const;
type Step = (typeof PROJECT_STEPS)[number];

const CONTENTS = [
  { title: "데이터 준비", steps: PROJECT_STEPS.slice(0, 2) },
  { title: "모델 학습과 예측", steps: PROJECT_STEPS.slice(2) },
];

const PREPROCESSING = [
  { title: "입력값과 정답 분리", detail: "나이, 성별, 객실 등급을 입력값으로 쓰고 생존 여부는 정답으로 따로 둡니다." },
  { title: "빈 값 채우기", detail: "학습 데이터에서 나이의 중앙값을 구한 뒤, 학습 데이터와 테스트 데이터에서 나이가 비어 있는 곳에 같은 값을 넣습니다." },
  { title: "범주형 값 변환", detail: "성별과 객실 등급은 범주별로 열을 만들고, 해당하면 1, 아니면 0으로 표시합니다." },
];

const DATA_SUMMARY = [
  { label: "학습 데이터", key: "count", unit: "명" },
  { label: "테스트 데이터", key: "test_count", unit: "명" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%" },
] as const;
type TitanicSummary = Record<(typeof DATA_SUMMARY)[number]["key"], number>;
const MODEL_ACCURACY = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

const fieldClass = "w-full rounded-xl bg-background text-base dark:bg-background";

function TitanicHero({ current, onSelect }: { current: Step; onSelect: (step: Step) => void }) {
  const [open, setOpen] = useState(false);
  const Icon = open ? X : Menu;

  return (
    <div>
      <Image
        src={titanicHero}
        alt="서로를 끌어안은 두 사람과 밤바다에서 침몰하는 타이타닉호를 그린 픽셀 아트"
        priority
        className="block h-auto w-full rounded-2xl"
      />
      <div className="mt-3 flex justify-end">
        <Button
          type="button"
          aria-expanded={open}
          aria-controls="titanic-contents"
          onClick={() => setOpen(!open)}
          className="h-[42px] cursor-pointer rounded-2xl bg-foreground px-4 text-[13px] font-semibold text-background hover:bg-foreground/85"
        >
          <Icon aria-hidden="true" />
          {open ? "목차 닫기" : "목차 보기"}
        </Button>
      </div>
      <nav
        id="titanic-contents"
        aria-label="타이타닉 목차"
        hidden={!open}
        className="mt-3 scroll-mt-44 rounded-2xl border border-border bg-white p-4 dark:bg-[#2e2e2e]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {CONTENTS.map(({ title, steps }) => (
            <div key={title}>
              <p className="mb-2 px-2 text-sm font-semibold">{title}</p>
              <ol>
                {steps.map((step) => (
                  <li key={step.number}>
                    <button
                      type="button"
                      aria-current={current === step ? "step" : undefined}
                      aria-controls="titanic-step"
                      onClick={(event) => {
                        onSelect(step);
                        event.currentTarget.closest("nav")?.scrollIntoView({ block: "start" });
                      }}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground aria-[current=step]:bg-neutral-200 aria-[current=step]:font-semibold aria-[current=step]:text-foreground sm:min-h-10 dark:hover:bg-neutral-700 dark:aria-[current=step]:bg-neutral-600"
                    >
                      <span className="tabular-nums">{step.number}</span>
                      {step.title}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function TitanicDashboard() {
  const [current, setCurrent] = useState<Step>(PROJECT_STEPS[0]);
  const [survived, setSurvived] = useState<boolean | null>(null);
  const [summary, setSummary] = useState<TitanicSummary | null>(null);
  const [summaryError, setSummaryError] = useState(false);

  useEffect(() => {
    let active = true;

    api<TitanicSummary>("/titanic")
      .then((data) => {
        if (!data || !DATA_SUMMARY.every(({ key }) => Number.isFinite(data[key]))) {
          throw new Error("Invalid Titanic summary");
        }
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) setSummaryError(true);
      });

    return () => { active = false; };
  }, []);

  function predictSurvival(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const passenger = new FormData(event.currentTarget);
    const age = Number(passenger.get("age"));
    const cabin = passenger.get("cabin");
    const isFemale = passenger.get("sex") === "female";

    // Preview the result states with a local rule until a model is connected.
    setSurvived(age < 12 || (isFemale && cabin !== "3") || (cabin === "1" && age < 40));
  }

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <DetailBreadcrumb title="타이타닉" />
      <TitanicHero current={current} onSelect={setCurrent} />
      <section
        aria-labelledby="titanic-dashboard-title"
        className="mt-6 min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <Image
              src="/images/타이타닉/titanic-icon.png"
              alt=""
              width={104}
              height={104}
              className="-m-4 w-20 shrink-0 drop-shadow-sm min-[375px]:w-[104px]"
            />
            <div>
              <h1 id="titanic-dashboard-title" className="text-xl font-bold sm:text-2xl">타이타닉 생존자 예측</h1>
              <p className="text-sm text-muted-foreground">Titanic · Machine Learning Project</p>
            </div>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">실습 프로젝트 01</span>
        </header>

        <div id="titanic-step" className="mt-5">
          <h2 aria-live="polite" className="mb-4 text-xl font-bold">
            {current.number} {current.title}
          </h2>

          <div hidden={current.number !== "01"}>
            {summaryError && <p role="alert" className="mb-3 text-sm text-destructive">타이타닉 데이터 요약을 불러오지 못했습니다.</p>}
            <dl id="data-exploration" aria-label="타이타닉 데이터 요약" aria-busy={!summary && !summaryError} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {DATA_SUMMARY.map(({ label, key, unit }) => (
                <div key={key} className="rounded-2xl border border-border bg-muted p-3">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{summary ? `${summary[key]}${unit}` : "—"}</dd>
                </div>
              ))}
            </dl>
          </div>

          <section hidden={current.number !== "02"} className="rounded-2xl border border-border p-4">
            <h3 className="text-lg font-bold">전처리 과정 예시</h3>
            <ol className="mt-3 divide-y divide-border">
              {PREPROCESSING.map(({ title, detail }, index) => (
                <li key={title} className="flex gap-3 py-3 last:pb-0">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">{index + 1}</span>
                  <div>
                    <h4 className="font-semibold">{title}</h4>
                    <p className="mt-1 text-sm leading-relaxed break-keep text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section hidden={current.number !== "03"} aria-labelledby="model-accuracy-title" className="min-w-0 rounded-2xl border border-border bg-muted p-4">
            <h3 id="model-accuracy-title" className="text-lg font-bold">알고리즘 성능 비교</h3>
            <p className="mt-1 text-sm text-muted-foreground">정확도 · 예시 데이터</p>
            <ul className="mt-4 space-y-4">
              {MODEL_ACCURACY.map(({ name, accuracy }) => (
                <li key={name}>
                  <div className="mb-1.5 flex justify-between gap-2 text-sm">
                    <span>{name}</span>
                    <span className="tabular-nums">{accuracy}%</span>
                  </div>
                  <div aria-hidden="true" className="h-2.5 rounded-full bg-border">
                    <div className="h-full rounded-full bg-foreground" style={{ width: `${accuracy}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section hidden={current.number !== "04"} aria-labelledby="survival-prediction-title" className="min-w-0 rounded-2xl border border-border bg-muted p-4">
            <h3 id="survival-prediction-title" className="text-lg font-bold">나의 생존 가능성 예측</h3>
            <p className="mt-1 text-sm text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
            <form onSubmit={predictSurvival} className="mt-3 grid gap-3 text-sm">
              <div className="grid gap-1.5">
                <Label htmlFor="titanic-sex" className="font-normal">성별</Label>
                <Select name="sex" defaultValue="female">
                  <SelectTrigger id="titanic-sex" className={fieldClass}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="female">여성</SelectItem>
                    <SelectItem value="male">남성</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="titanic-age" className="font-normal">나이</Label>
                <Input id="titanic-age" name="age" type="number" min={0} max={120} required defaultValue={25} className={fieldClass} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="titanic-cabin" className="font-normal">객실 등급</Label>
                <Select name="cabin" defaultValue="1">
                  <SelectTrigger id="titanic-cabin" className={fieldClass}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1등석</SelectItem>
                    <SelectItem value="2">2등석</SelectItem>
                    <SelectItem value="3">3등석</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" size="lg" className="h-11 rounded-xl bg-foreground font-semibold text-background hover:bg-foreground/85">
                생존 예측하기
              </Button>
              <output className="grid gap-1 rounded-2xl border border-border bg-card p-3 text-center">
                <span className="text-muted-foreground">{survived === null ? "예측 결과 예시" : "모의 예측 결과"}</span>
                <strong className="text-2xl text-foreground">
                  {survived === false ? "생존하지 못함" : "생존"}
                </strong>
              </output>
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}
