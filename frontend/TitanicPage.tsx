import { useState, type FormEvent } from "react";
import { Ship } from "lucide-react";
import titanicHero from "./assets/titanic-hero-pixel.png";

const PROJECT_STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];
const DATA_SUMMARY = [
  { label: "학습 데이터", value: "891명" },
  { label: "테스트 데이터", value: "418명" },
  { label: "학습 데이터 생존자", value: "342명" },
  { label: "학습 데이터 생존율", value: "38.4%" },
];
const MODEL_ACCURACY = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-background dark:border-input px-3 py-2.5 text-base text-foreground focus-visible:outline-2 focus-visible:outline-slate-600";

export function TitanicPage() {
  const [survived, setSurvived] = useState<boolean | null>(null);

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
    <main className="mr-4 ml-20 max-w-[70rem] pt-4 pb-6 md:mx-auto md:w-[70%]">
      <img
        src={titanicHero}
        alt="서로를 끌어안은 두 사람과 밤바다에서 침몰하는 타이타닉호를 그린 픽셀 아트"
        width={2172}
        height={724}
        className="block h-auto w-full rounded-2xl"
      />
      <section
        aria-labelledby="titanic-dashboard-title"
        className="mt-6 rounded-3xl border border-border bg-card p-4 text-foreground sm:p-5"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <Ship className="size-7 shrink-0" aria-hidden="true" />
            <div>
              <h1 id="titanic-dashboard-title" className="text-xl font-bold sm:text-2xl">타이타닉 생존자 예측</h1>
              <p className="text-sm text-muted-foreground">Titanic · Machine Learning Project</p>
            </div>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">실습 프로젝트 01</span>
        </header>

        <ol aria-label="프로젝트 진행 단계" className="grid grid-cols-2 gap-3 py-5 text-sm font-medium text-muted-foreground lg:grid-cols-4">
          {PROJECT_STEPS.map((step, index) => <li key={step}>{index + 1}. {step}</li>)}
        </ol>

        <dl aria-label="예시 데이터 요약" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {DATA_SUMMARY.map(({ label, value }) => (
            <div key={label} className="rounded-2xl border border-border bg-slate-50 dark:bg-muted/40 p-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="model-accuracy-title" className="min-w-0 rounded-2xl border border-border bg-slate-50 dark:bg-muted/40 p-4">
            <h2 id="model-accuracy-title" className="text-lg font-bold">알고리즘 성능 비교</h2>
            <p className="mt-1 text-sm text-muted-foreground">정확도 · 예시 데이터</p>
            <ul className="mt-4 space-y-4">
              {MODEL_ACCURACY.map(({ name, accuracy }) => (
                <li key={name}>
                  <div className="mb-1.5 flex justify-between gap-2 text-sm">
                    <span>{name}</span>
                    <span className="tabular-nums">{accuracy}%</span>
                  </div>
                  <div aria-hidden="true" className="h-2.5 rounded-full bg-slate-200 dark:bg-muted">
                    <div className="h-full rounded-full bg-slate-500 dark:bg-primary" style={{ width: `${accuracy}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="survival-prediction-title" className="min-w-0 rounded-2xl border border-border bg-slate-50 dark:bg-muted/40 p-4">
            <h2 id="survival-prediction-title" className="text-lg font-bold">나의 생존 가능성 예측</h2>
            <p className="mt-1 text-sm text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
            <form onSubmit={predictSurvival} className="mt-3 grid gap-3 text-sm">
              <label>
                성별
                <select name="sex" defaultValue="female" className={fieldClass}>
                  <option value="female">여성</option>
                  <option value="male">남성</option>
                </select>
              </label>
              <label>
                나이
                <input name="age" type="number" min={0} max={120} required defaultValue={25} className={fieldClass} />
              </label>
              <label>
                객실 등급
                <select name="cabin" defaultValue="1" className={fieldClass}>
                  <option value="1">1등석</option>
                  <option value="2">2등석</option>
                  <option value="3">3등석</option>
                </select>
              </label>
              <button type="submit" className="rounded-xl bg-slate-800 px-4 py-3 font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90">
                생존 예측하기
              </button>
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
