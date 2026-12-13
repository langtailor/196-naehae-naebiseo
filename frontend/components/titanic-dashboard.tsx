"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import titanicHero from "@/assets/titanic-hero-pixel.png";

const PROJECT_STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];
const CONTENTS = [
  { title: "데이터 준비", targets: ["data-exploration", "preprocessing"] },
  { title: "모델 학습과 예측", targets: ["model-accuracy-title", "survival-prediction-title"] },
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

function TitanicHero() {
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
          className="h-[42px] cursor-pointer rounded-full bg-foreground px-4 text-[13px] font-semibold text-background hover:bg-foreground/85"
        >
          <Icon aria-hidden="true" />
          {open ? "목차 닫기" : "목차 보기"}
        </Button>
      </div>
      <nav
        id="titanic-contents"
        aria-label="타이타닉 목차"
        hidden={!open}
        className="mt-3 rounded-2xl border border-border bg-white p-4 dark:bg-[#2e2e2e]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {CONTENTS.map(({ title, targets }, groupIndex) => (
            <div key={title}>
              <p className="mb-2 px-2 text-sm font-semibold">{title}</p>
              <ol>
                {targets.map((target, index) => {
                  const step = groupIndex * 2 + index;
                  return (
                    <li key={target}>
                      <a
                        href={`#${target}`}
                        className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:min-h-10 dark:hover:bg-neutral-700"
                      >
                        <span aria-hidden="true" className="tabular-nums">0{step + 1}</span>
                        {PROJECT_STEPS[step]}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function TitanicDashboard() {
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
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pt-4 pb-6 [&_:target]:scroll-mt-28">
      <TitanicHero />
      <section
        aria-labelledby="titanic-dashboard-title"
        className="mt-6 rounded-3xl border border-border bg-card p-4 text-foreground sm:p-5"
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

        <ol aria-label="프로젝트 진행 단계" className="grid grid-cols-2 gap-3 py-5 text-sm font-medium text-muted-foreground lg:grid-cols-4">
          {PROJECT_STEPS.map((step, index) => <li key={step} id={step === "전처리" ? "preprocessing" : undefined}>{index + 1}. {step}</li>)}
        </ol>

        {summaryError && <p role="alert" className="mb-3 text-sm text-destructive">타이타닉 데이터 요약을 불러오지 못했습니다.</p>}
        <dl id="data-exploration" aria-label="타이타닉 데이터 요약" aria-busy={!summary && !summaryError} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {DATA_SUMMARY.map(({ label, key, unit }) => (
            <div key={key} className="rounded-2xl border border-border bg-muted p-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{summary ? `${summary[key]}${unit}` : "—"}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="model-accuracy-title" className="min-w-0 rounded-2xl border border-border bg-muted p-4">
            <h2 id="model-accuracy-title" className="text-lg font-bold">알고리즘 성능 비교</h2>
            <p className="mt-1 text-sm text-muted-foreground">정확도 · 예시 데이터</p>
            <ul className="mt-4 space-y-4">
              {MODEL_ACCURACY.map(({ name, accuracy }) => (
                <li key={name}>
                  <div className="mb-1.5 flex justify-between gap-2 text-sm">
                    <span>{name}</span>
                    <span className="tabular-nums">{accuracy}%</span>
                  </div>
                  <div aria-hidden="true" className="h-2.5 rounded-full bg-border">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${accuracy}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="survival-prediction-title" className="min-w-0 rounded-2xl border border-border bg-muted p-4">
            <h2 id="survival-prediction-title" className="text-lg font-bold">나의 생존 가능성 예측</h2>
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
              <Button type="submit" size="lg" className="h-11 rounded-xl font-semibold">
                생존 예측하기
              </Button>
              <output className="grid gap-1 rounded-xl border border-border bg-card p-3 text-center">
                <span className="text-muted-foreground">{survived === null ? "예측 결과 예시" : "모의 예측 결과"}</span>
                <strong className={survived === false ? "text-2xl text-rose-700 dark:text-rose-400" : "text-2xl text-emerald-700 dark:text-emerald-400"}>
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
