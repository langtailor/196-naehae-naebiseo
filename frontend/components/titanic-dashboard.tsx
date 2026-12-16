"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrainExplorer } from "@/components/titanic-tables";
import { TitanicPreprocessing } from "@/components/titanic-preprocessing";
import { api, ApiError } from "@/lib/api";
import titanicHero from "@/assets/titanic-hero-pixel.png";

const PROJECT_STEPS = [
  { number: "01", title: "데이터 탐색", id: "exploration" },
  { number: "02", title: "데이터 진단 및 전처리", id: "diagnosis" },
  { number: "03", title: "전처리 결과", id: "results" },
  { number: "04", title: "모델 학습", id: "model" },
  { number: "05", title: "생존 예측", id: "prediction" },
] as const;
type Step = (typeof PROJECT_STEPS)[number];

const CONTENTS = [
  { title: "데이터 준비", steps: PROJECT_STEPS.slice(0, 3) },
  { title: "모델 학습과 예측", steps: PROJECT_STEPS.slice(3) },
];

const DATA_SUMMARY = [
  { label: "학습 데이터", key: "count", unit: "명", href: null },
  { label: "테스트 데이터", key: "test_count", unit: "명", href: "/titanic/test" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명", href: "/titanic/survivors" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%", href: null },
] as const;
type TitanicSummary = Record<(typeof DATA_SUMMARY)[number]["key"], number>;
type StrategyScore = { strategy: string; accuracy: number; baseline_diff: number };
type LearningResult = { baseline_accuracy: number; scores: StrategyScore[] };
type LearningStatus = "idle" | "loading" | "done" | "error";
const PCLASSES = [1, 2, 3] as const;
type PredictRequest = { gender: "female" | "male"; age: number; pclass: (typeof PCLASSES)[number] };
type PredictResponse = { survived: boolean; strategy: string };

const fieldClass = "w-full rounded-xl bg-background text-base dark:bg-background";

function TitanicHero({ current, hasResult, onSelect }: { current: Step; hasResult: boolean; onSelect: (step: Step) => void }) {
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
                      aria-controls={step.id === "results" && !hasResult ? undefined : step.id}
                      disabled={step.id === "results" && !hasResult}
                      onClick={() => onSelect(step)}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl disabled:cursor-default disabled:opacity-50 px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground aria-[current=step]:bg-neutral-200 aria-[current=step]:font-semibold aria-[current=step]:text-foreground sm:min-h-10 dark:hover:bg-neutral-700 dark:aria-[current=step]:bg-neutral-600"
                    >
                      <span className="tabular-nums">{step.number}</span>
                      {step.title}{step.id === "results" && !hasResult && " (적용 후)"}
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
  const [hasResult, setHasResult] = useState(false);
  const [explorer, setExplorer] = useState<"initial" | "open" | "closed">("initial");
  const expanded = explorer === "open";
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predictError, setPredictError] = useState<string | null>(null);
  const [summary, setSummary] = useState<TitanicSummary | null>(null);
  const [summaryError, setSummaryError] = useState(false);
  const [learning, setLearning] = useState<LearningResult | null>(null);
  const [learningStatus, setLearningStatus] = useState<LearningStatus>("idle");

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

  function loadLearning() {
    setLearningStatus("loading");
    api<LearningResult>("/titanic/learning")
      .then((data) => {
        if (!data || !Number.isFinite(data.baseline_accuracy) || !Array.isArray(data.scores)) {
          throw new Error("Invalid learning result");
        }
        setLearning(data);
        setLearningStatus("done");
      })
      .catch(() => setLearningStatus("error"));
  }

  function navigate(step: Step) {
    setCurrent(step);
    if (step.id === "model" && (learningStatus === "idle" || learningStatus === "error")) {
      loadLearning();
    }
    requestAnimationFrame(() => {
      const section = document.getElementById(step.id);
      section?.focus({ preventScroll: true });
      section?.scrollIntoView();
    });
  }

  function predictSurvival(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const pclass = PCLASSES.find((value) => value === Number(form.get("pclass")));
    if (pclass === undefined) {
      setPredictError("객실 등급을 선택해 주세요.");
      return;
    }
    const passenger: PredictRequest = {
      gender: form.get("gender") === "male" ? "male" : "female",
      age: Number(form.get("age")),
      pclass,
    };

    setPredicting(true);
    setPredictError(null);
    api<PredictResponse>("/titanic/predict", passenger)
      .then((data) => {
        if (typeof data?.survived !== "boolean") throw new Error("Invalid prediction");
        setPrediction(data);
      })
      .catch((error: unknown) => {
        setPrediction(null);
        setPredictError(error instanceof ApiError ? error.message : "생존 예측에 실패했습니다.");
      })
      .finally(() => setPredicting(false));
  }

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <DetailBreadcrumb title="타이타닉" />
      <TitanicHero current={current} hasResult={hasResult} onSelect={navigate} />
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

        <div className="mt-5">
          <div hidden={current.id === "model" || current.id === "prediction"}>
            <h2 tabIndex={-1} id="exploration" className="mb-4 scroll-mt-[calc(var(--site-header-height)+16px)] text-xl font-bold">01 데이터 탐색</h2>
            {summaryError && <p role="alert" className="mb-3 text-sm text-destructive">타이타닉 데이터 요약을 불러오지 못했습니다.</p>}
            <div aria-label="타이타닉 데이터 요약" role="group" aria-busy={!summary && !summaryError} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {DATA_SUMMARY.map(({ label, key, unit, href }) => {
                const content = (
                  <>
                    <span className="block text-sm text-muted-foreground">{label}</span>
                    <span className="mt-1 block text-xl font-bold tabular-nums sm:text-2xl">{summary ? `${summary[key]}${unit}` : "—"}</span>
                  </>
                );
                return key === "count" ? (
                  <button key={key} type="button" aria-expanded={expanded} aria-controls="original-data"
                    onClick={() => setExplorer(expanded ? "closed" : "open")}
                    className="relative cursor-pointer rounded-2xl border bg-muted p-3 text-left hover:bg-secondary/40 focus-visible:outline-2 aria-expanded:border-foreground">
                    {content}
                    <ChevronDown aria-hidden="true" className={`absolute top-3 right-2 size-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                  </button>
                ) : summary && href ? (
                  <Link key={key} href={href} aria-label={`${label} ${summary[key]}${unit} 목록 보기`}
                    className="rounded-2xl border bg-muted p-3 hover:bg-secondary/40 focus-visible:outline-2">
                    {content}
                  </Link>
                ) : <div key={key} className="rounded-2xl border bg-muted p-3">{content}</div>;
              })}
            </div>
            <div id="original-data" hidden={!expanded}>{explorer !== "initial" && <TrainExplorer />}</div>
            <TitanicPreprocessing onApplied={() => {
              setHasResult(true);
              navigate(PROJECT_STEPS[2]);
            }} />
          </div>

          <section id="model" tabIndex={-1} hidden={current.id !== "model"} aria-labelledby="model-accuracy-title" className="min-w-0 scroll-mt-[calc(var(--site-header-height)+16px)] rounded-2xl border border-border bg-muted p-4">
            <h2 className="mb-4 text-xl font-bold">04 모델 학습</h2>
            <h3 id="model-accuracy-title" className="text-lg font-bold">알고리즘 성능 비교</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              5-fold 교차검증 정확도
              {learning && ` · Baseline(다수 클래스) ${learning.baseline_accuracy.toFixed(4)}`}
            </p>
            {learningStatus === "loading" && <p role="status" className="mt-4 text-sm text-muted-foreground">알고리즘을 학습하고 있습니다…</p>}
            {learningStatus === "error" && (
              <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-sm text-destructive">
                모델 학습 결과를 불러오지 못했습니다.
                <Button type="button" variant="outline" size="sm" onClick={loadLearning}>다시 시도</Button>
              </div>
            )}
            {learning && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
                <Table className="tabular-nums">
                  <TableCaption className="sr-only">전략별 정확도와 Baseline 대비 차이</TableCaption>
                  <TableHeader className="bg-secondary/60">
                    <TableRow>
                      <TableHead scope="col" className="px-3">전략</TableHead>
                      <TableHead scope="col" className="px-3 text-right">정확도</TableHead>
                      <TableHead scope="col" className="px-3 text-right">Baseline 대비</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {learning.scores.map(({ strategy, accuracy, baseline_diff }) => (
                      <TableRow key={strategy}>
                        <TableHead scope="row" className="px-3 font-normal">{strategy}</TableHead>
                        <TableCell className="px-3 text-right">{accuracy.toFixed(4)}</TableCell>
                        <TableCell className="px-3 text-right">{baseline_diff >= 0 ? "+" : ""}{baseline_diff.toFixed(3)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>

          <section id="prediction" tabIndex={-1} hidden={current.id !== "prediction"} aria-labelledby="survival-prediction-title" className="min-w-0 scroll-mt-[calc(var(--site-header-height)+16px)] rounded-2xl border border-border bg-muted p-4">
            <h2 className="mb-4 text-xl font-bold">05 생존 예측</h2>
            <h3 id="survival-prediction-title" className="text-lg font-bold">나의 생존 가능성 예측</h3>
            <p className="mt-1 text-sm text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
            <form onSubmit={predictSurvival} className="mt-3 grid gap-3 text-sm">
              <div className="grid gap-1.5">
                <Label htmlFor="titanic-sex" className="font-normal">성별</Label>
                <Select name="gender" defaultValue="female">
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
                <Select name="pclass" defaultValue="1">
                  <SelectTrigger id="titanic-cabin" className={fieldClass}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1등석</SelectItem>
                    <SelectItem value="2">2등석</SelectItem>
                    <SelectItem value="3">3등석</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" size="lg" disabled={predicting} className="h-11 rounded-xl bg-foreground font-semibold text-background hover:bg-foreground/85">
                {predicting ? "예측하는 중…" : "생존 예측하기"}
              </Button>
              <output aria-live="polite" className="grid gap-1 rounded-2xl border border-border bg-card p-3 text-center">
                {predictError ? (
                  <span role="alert" className="text-destructive">{predictError}</span>
                ) : (
                  <>
                    <span className="text-muted-foreground">
                      {prediction ? `${prediction.strategy} 모델 예측 결과` : "성별·나이·객실 등급을 입력하고 예측해 보세요"}
                    </span>
                    <strong className="text-2xl text-foreground">
                      {prediction ? (prediction.survived ? "생존" : "생존하지 못함") : "—"}
                    </strong>
                  </>
                )}
              </output>
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}
