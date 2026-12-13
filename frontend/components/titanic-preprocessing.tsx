import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Choice, columnLabel, labels, PassengerTable, type Passenger } from "./titanic-tables";

const types = { integer: "정수", decimal: "실수", text: "문자열" };
const methods = {
  Age: { keep: "유지", median: "중앙값으로 대체" },
  Cabin: { keep: "유지", exclude: "피처 제외" },
};
type Rules = { Age: "keep" | "median"; Cabin: "keep" | "exclude" };
type Diagnosis = {
  column: string;
  data_type: keyof typeof types;
  missing_count: number;
  missing_percent: number;
  outlier_count: number | null;
  lower_bound: number | null;
  upper_bound: number | null;
};
type Result = {
  rules: Rules;
  rows: Passenger[];
  before_count: number;
  after_count: number;
  excluded_columns: string[];
  filled_count: number;
  changed_ids: string[];
  age_median: number | null;
};

function ruleSummary({ Age, Cabin }: Rules) {
  return [
    Age === "median" && `${labels.Age} → 중앙값 대체`,
    Cabin === "exclude" && `${labels.Cabin} → 피처 제외`,
  ].filter(Boolean).join(" · ") || "모든 피처 유지";
}

function Results({ result }: { result: Result }) {
  const [changedOnly, setChangedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const changed = new Set(result.changed_ids);
  const rows = changedOnly ? result.rows.filter(row => changed.has(row.PassengerId)) : result.rows;
  const size = 20;
  return (
    <div className="space-y-4 pt-4">
      <h2 className="text-xl font-bold">03 전처리 결과</h2>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["처리 전", `${result.before_count}명`],
          ["처리 후", `${result.after_count}명`],
          ["제외한 열", result.excluded_columns.map(columnLabel).join(", ") || "없음"],
          ["채운 결측값", `${result.filled_count}건`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border p-3">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-semibold break-keep">{value}</dd>
          </div>
        ))}
      </dl>
      {result.age_median !== null && (
        <p className="text-sm text-muted-foreground">전체 학습 데이터의 나이 중앙값은 {result.age_median}세입니다. 채운 값은 점선으로 표시했습니다.</p>
      )}
      <div className="flex flex-wrap gap-2">
        {["전체 결과", "변경된 행만"].map((name, index) => (
          <Button key={name} variant="outline" aria-pressed={changedOnly === (index === 1)}
            className="aria-pressed:bg-foreground aria-pressed:text-background"
            onClick={() => { setChangedOnly(index === 1); setPage(1); }}>{name}</Button>
        ))}
      </div>
      <PassengerTable caption="전처리 결과" changed={changed} onPage={setPage} empty="값이 변경된 행이 없습니다"
        data={{ rows: rows.slice((page - 1) * size, page * size), page, page_size: size, total: rows.length }} />
    </div>
  );
}

export function TitanicPreprocessing({ onApplied }: { onApplied: () => void }) {
  const [diagnosis, setDiagnosis] = useState<Diagnosis[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [rules, setRules] = useState<Rules>({ Age: "keep", Cabin: "keep" });
  const [editing, setEditing] = useState(true);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [version, setVersion] = useState(0);
  const editor = useRef<HTMLElement>(null);

  function loadDiagnosis() {
    api<Diagnosis[]>("/titanic/diagnosis").then(setDiagnosis).catch(() => setLoadError(true));
  }

  useEffect(() => { loadDiagnosis(); }, []);

  async function apply() {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const next = await api<Result>("/titanic/preprocess", rules);
      setResult(next);
      setVersion(value => value + 1);
      setEditing(false);
      onApplied();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  function edit() {
    if (!result) return;
    setRules(result.rules);
    setEditing(true);
    requestAnimationFrame(() => {
      editor.current?.focus({ preventScroll: true });
      editor.current?.scrollIntoView();
    });
  }

  return (
    <>
      <section id="diagnosis" ref={editor} tabIndex={-1} className="mt-8 scroll-mt-[calc(var(--site-header-height)+16px)] border-t pt-6 outline-none">
        <h2 className="text-xl font-bold">02 데이터 진단 및 전처리</h2>
        {editing && (
          <div className="mt-3 space-y-4 text-sm">
            <p className="leading-relaxed break-keep text-muted-foreground">
              검색 조건과 관계없이 train.csv 전체를 사용합니다. 나이와 운임은 결측을 뺀 값 중 Q1 − 1.5 × IQR 미만 또는 Q3 + 1.5 × IQR 초과를 이상치 후보로 표시합니다. IQR은 3사분위수와 1사분위수의 차이입니다.
            </p>
            {loadError ? (
              <p role="alert">진단 정보를 불러오지 못했습니다. <Button variant="link" onClick={() => { setLoadError(false); loadDiagnosis(); }}>다시 시도</Button></p>
            ) : !diagnosis ? <p role="status">데이터 진단 중…</p> : (
              <>
                <div className="overflow-x-auto rounded-2xl border">
                  <table className="w-full text-left tabular-nums">
                    <caption className="sr-only">학습 데이터 진단</caption>
                    <thead className="bg-secondary/60 max-md:sr-only">
                      <tr>{["컬럼", "자료형", "결측 건수·비율", "이상치 후보", "처리 방법"].map(text => (
                        <th key={text} scope="col" className="p-3 font-semibold whitespace-nowrap">{text}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {diagnosis.map(({ column, data_type, missing_count, missing_percent, outlier_count, lower_bound, upper_bound }) => (
                        <tr key={column} className="border-t max-md:grid max-md:gap-1 max-md:p-3 md:[&>*]:p-3">
                          <th scope="row" className="font-medium">{columnLabel(column)}</th>
                          <td className="text-muted-foreground">{types[data_type]}</td>
                          <td><span className="md:hidden">결측 </span>{missing_count}건 · {missing_percent}%</td>
                          <td>
                            <span className="md:hidden">이상치 후보 </span>{outlier_count === null ? "—" : `${outlier_count}건`}
                            {lower_bound !== null && upper_bound !== null && (
                              <span className="block text-xs text-muted-foreground">{Number(lower_bound.toFixed(4))} 미만 · {Number(upper_bound.toFixed(4))} 초과</span>
                            )}
                          </td>
                          <td>
                            {column === "Survived" ? <span className="font-semibold">정답 컬럼</span>
                              : column === "Age" || column === "Cabin" ? (
                                <Choice label={`${labels[column]} 처리 방법`} value={rules[column]} options={methods[column]} disabled={pending}
                                  onChange={value => setRules({ ...rules, [column]: value })} />
                              ) : "유지"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-muted-foreground">중앙값 대체는 빈 나이만 채웁니다. 피처 제외는 학습 입력에서 열을 빼고 승객은 유지합니다.</p>
                {failed && <p role="alert" className="text-destructive">전처리에 실패했습니다. 선택한 규칙을 확인하고 다시 시도해 주세요.</p>}
                <div className="flex justify-end">
                  <Button size="lg" disabled={pending} onClick={apply} className="bg-foreground text-background hover:bg-foreground/85">
                    {pending ? "적용 중…" : "전처리 적용"}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </section>
      {result && (
        <section id="results" tabIndex={-1} className="mt-4 min-h-(--content-min-height) scroll-mt-[calc(var(--site-header-height)+8px)] outline-none">
          <div className="sticky top-(--site-header-height) z-10 flex flex-wrap items-center justify-between gap-2 border-b bg-card py-3 text-xs sm:text-sm">
            <p className="font-medium break-keep">{ruleSummary(result.rules)}</p>
            <Button variant="outline" size="sm" onClick={edit} disabled={pending || editing}>규칙 수정</Button>
          </div>
          <Results key={version} result={result} />
        </section>
      )}
    </>
  );
}
