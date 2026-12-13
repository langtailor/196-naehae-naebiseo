import { useEffect, useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { FeatureScales, ScaleLabel, ScaleSettings, type ClassScale, type Scale } from "./titanic-scales";
import { Choice, columnLabel, labels, PassengerTable, type Passenger } from "./titanic-tables";

const types = { integer: "정수", decimal: "실수", text: "문자열" };
const ageMethods = { keep: "유지", median: "중앙값으로 대체" };
const recommendedExclusions = ["PassengerId", "Name", "Ticket", "Cabin"];
const checkboxClass = "size-4 shrink-0 cursor-pointer accent-foreground disabled:cursor-default";
const rowClass = "border-t max-md:grid max-md:grid-cols-[auto_1fr] max-md:gap-x-3 max-md:gap-y-1 max-md:p-3 max-md:[&>*:not(:first-child)]:col-start-2 md:[&>*]:p-3";
const derivedFeatures: {
  key: string;
  name: string;
  type: keyof typeof types;
  scale: Scale;
  methods: string[];
}[] = [
  { key: "Title", name: "호칭", type: "text", scale: "nominal", methods: ["호칭 추출", "희소 호칭 통합"] },
  { key: "AgeBand", name: "나이대", type: "text", scale: "ordinal", methods: ["10세 단위", "생애주기별", "4분위"] },
  { key: "FareBand", name: "운임 밴드", type: "text", scale: "ordinal", methods: ["동일 너비 4구간", "4분위", "5분위"] },
  { key: "FamilySize", name: "가족 수", type: "integer", scale: "ratio", methods: ["가족 수 합산"] },
  { key: "IsAlone", name: "단독 탑승 여부", type: "integer", scale: "nominal", methods: ["단독 탑승 구분"] },
  { key: "Deck", name: "갑판", type: "text", scale: "nominal", methods: ["객실 첫 문자 추출"] },
  { key: "TicketGroupSize", name: "동일 승차권 인원수", type: "integer", scale: "ratio", methods: ["승차권별 집계"] },
  { key: "FarePerPerson", name: "1인당 추정 운임", type: "decimal", scale: "ratio", methods: ["인원별 운임 배분"] },
];

type Rules = { pclass_scale: ClassScale; Age: "keep" | "median"; excluded_columns: string[] };
type Diagnosis = {
  column: string;
  measurement_scale: Scale;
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
  feature_columns: string[];
  feature_scales: Record<string, Scale>;
  changed_indices: number[];
  age_median: number | null;
};

function ruleSummary({ Age, excluded_columns }: Rules) {
  const count = excluded_columns.length;
  const omitted = count === 1 ? `${labels[excluded_columns[0]]} → 피처 제외` : `피처 ${count}개 제외`;
  return [Age === "median" && "나이 → 중앙값 대체", count > 0 && omitted]
    .filter(Boolean).join(" · ") || "모든 피처 유지";
}

function Results({ result }: { result: Result }) {
  const [changedOnly, setChangedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const changed = new Set(result.changed_indices.map(index => result.rows[index]));
  const rows = changedOnly ? Array.from(changed) : result.rows;
  const size = 20;
  return (
    <div className="space-y-4 pt-4">
      <h2 className="text-xl font-bold">03 전처리 결과</h2>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["처리 전", `${result.before_count}명`],
          ["처리 후", `${result.after_count}명`],
          ["선택 피처", `${result.feature_columns.length}개`],
          ["제외 피처", `${result.excluded_columns.length}개`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border p-3">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-semibold break-keep">{value}</dd>
          </div>
        ))}
      </dl>
      <FeatureScales features={result.feature_scales} />
      {result.excluded_columns.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">제외한 열</span>
          {result.excluded_columns.map(key => (
            <span key={key} className="rounded-md bg-secondary px-2 py-1 text-xs">{columnLabel(key)}</span>
          ))}
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        채운 결측값 {result.filled_count}건
        {result.age_median !== null && ` · 전체 학습 데이터의 나이 중앙값 ${result.age_median}세로 채운 값은 점선으로 표시했습니다.`}
      </p>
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
  const [rules, setRules] = useState<Rules>({ pclass_scale: "ordinal", Age: "keep", excluded_columns: [] });
  const [practice, setPractice] = useState<Record<string, { checked: boolean; method: string }>>({});
  const [hideExcluded, setHideExcluded] = useState(false);
  const excluded = rules.excluded_columns;
  const selectedCount = (diagnosis?.length ?? 1) - 1 - excluded.length;

  function setExcluded(columns: string[]) {
    setRules({ ...rules, excluded_columns: columns });
  }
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
    if (pending || selectedCount < 1) return;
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
    setRules({ pclass_scale: result.rules.pclass_scale, Age: result.rules.Age, excluded_columns: result.excluded_columns });
    setHideExcluded(false);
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
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
                  <div>
                    <h3 className="font-semibold">측정 척도 · 명–서–등–비 (NOIR)</h3>
                    <p className="mt-1 break-keep text-muted-foreground">원본에는 등간척도가 없습니다. 객실 등급은 분석 목적에 따라 순서를 반영하거나 그룹만 구분할 수 있습니다.</p>
                  </div>
                  <ScaleSettings value={rules.pclass_scale} excluded={excluded.includes("Pclass")} disabled={pending}
                    onSave={pclass_scale => setRules({ ...rules, pclass_scale })} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p aria-live="polite" className="text-muted-foreground tabular-nums">
                    원본 {diagnosis.length}개 · <strong className="text-foreground">선택 피처 {selectedCount}개</strong> · 제외 {excluded.length}개 · 정답 1개
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" disabled={pending} onClick={() => setExcluded([])}>전체 선택</Button>
                    <Button variant="outline" size="sm" disabled={pending} onClick={() => setExcluded(recommendedExclusions)}>추천 선택</Button>
                    <label className="flex cursor-pointer items-center gap-2 py-1 sm:ml-2">
                      <input type="checkbox" className={checkboxClass} checked={hideExcluded}
                        onChange={event => setHideExcluded(event.target.checked)} />
                      제외한 컬럼 숨기기
                    </label>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-2xl border">
                  <table className="w-full text-left tabular-nums">
                    <caption className="sr-only">학습 데이터 진단</caption>
                    <thead className="bg-secondary/60 max-md:sr-only">
                      <tr>{["사용", "컬럼", "자료형", "측정 척도", "결측 건수·비율", "이상치 후보", "처리 방법"].map(text => (
                        <th key={text} scope="col" className="p-3 font-semibold whitespace-nowrap">{text}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {diagnosis.map(({ column, data_type, measurement_scale, missing_count, missing_percent, outlier_count, lower_bound, upper_bound }) => {
                        const omitted = excluded.includes(column);
                        if (omitted && hideExcluded) return null;
                        return (
                          <tr key={column} className={`${rowClass} ${omitted ? "bg-secondary/20 text-muted-foreground" : ""}`}>
                            <td className="w-5">
                              {column === "Survived" ? (
                                <LockKeyhole className="size-4 text-muted-foreground" aria-label="정답 컬럼 고정" />
                              ) : (
                                <input id={`feature-${column}`} type="checkbox" className={checkboxClass}
                                  checked={!omitted} disabled={pending}
                                  onChange={() => setExcluded(omitted ? excluded.filter(key => key !== column) : [...excluded, column])} />
                              )}
                            </td>
                            <th scope="row" className="font-medium">
                              {column === "Survived" ? columnLabel(column) : (
                                <label className="cursor-pointer" htmlFor={`feature-${column}`}>{columnLabel(column)}</label>
                              )}
                            </th>
                            <td className="text-muted-foreground">{types[data_type]}</td>
                            <td>
                              <span className="md:hidden">측정 척도 · </span>
                              <ScaleLabel scale={measurement_scale} />
                              {column === "Pclass" && !omitted && rules.pclass_scale === "nominal" && (
                                <span className="block text-xs font-medium">분석 시 명목</span>
                              )}
                            </td>
                            <td><span className="md:hidden">결측 </span>{missing_count}건 · {missing_percent}%</td>
                            <td>
                              <span className="md:hidden">이상치 후보 </span>{outlier_count === null ? "—" : `${outlier_count}건`}
                              {lower_bound !== null && upper_bound !== null && (
                                <span className="block text-xs text-muted-foreground">{Number(lower_bound.toFixed(4))} 미만 · {Number(upper_bound.toFixed(4))} 초과</span>
                              )}
                            </td>
                            <td>
                              {column === "Survived" ? <span className="font-semibold">정답 컬럼</span>
                                : omitted ? "제외"
                                : column === "Age" ? (
                                  <Choice label="나이 처리 방법" value={rules.Age} options={ageMethods} disabled={pending}
                                    onChange={value => setRules({ ...rules, Age: value === "median" ? "median" : "keep" })} />
                                ) : "유지"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tbody aria-label="파생 피처">
                      <tr className="border-t bg-secondary/40">
                        <th scope="rowgroup" colSpan={7} className="p-3 font-semibold">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>파생 피처 · {derivedFeatures.filter(({ key }) => practice[key]?.checked).length}개 선택</span>
                            <span className="text-xs font-normal break-keep text-muted-foreground">연습용 선택입니다. 전처리 결과에는 반영되지 않습니다.</span>
                          </div>
                        </th>
                      </tr>
                      {derivedFeatures.map(({ key, name, type, scale, methods }) => {
                        const choice = practice[key] ?? { checked: false, method: "" };
                        if (hideExcluded && !choice.checked) return null;
                        return (
                          <tr key={key} className={rowClass}>
                            <td className="w-5">
                              <input id={`derived-${key}`} type="checkbox" className={checkboxClass}
                                checked={choice.checked} disabled={pending}
                                onChange={event => setPractice({ ...practice, [key]: { ...choice, checked: event.target.checked } })} />
                            </td>
                            <th scope="row" className="font-medium">
                              <label className="cursor-pointer break-keep" htmlFor={`derived-${key}`}>{name}({key})</label>
                            </th>
                            <td className="text-muted-foreground">{types[type]}</td>
                            <td><span className="md:hidden">측정 척도 · </span><ScaleLabel scale={scale} /></td>
                            <td className="text-muted-foreground"><span className="md:hidden">결측 </span>—</td>
                            <td className="text-muted-foreground"><span className="md:hidden">이상치 후보 </span>—</td>
                            <td>
                              {methods.length === 1 ? methods[0] : (
                                <Choice label={`${name} 생성 방법`} value={choice.method || "none"}
                                  options={{ none: "방법 선택", ...Object.fromEntries(methods.map(method => [method, method])) }}
                                  disabled={!choice.checked || pending}
                                  onChange={method => setPractice({ ...practice, [key]: { ...choice, method } })} />
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="text-muted-foreground">추천 선택은 승객 번호, 이름, 승차권 번호, 객실 번호를 제외합니다. 체크를 해제한 열은 학습 입력과 결과 표에서 빠지며 원본은 유지됩니다.</p>
                {selectedCount === 0 && <p role="alert">분석할 피처를 하나 이상 선택해 주세요.</p>}
                {failed && <p role="alert" className="text-destructive">전처리에 실패했습니다. 선택한 규칙을 확인하고 다시 시도해 주세요.</p>}
                <div className="flex justify-end">
                  <Button size="lg" disabled={pending || selectedCount === 0} onClick={apply} className="bg-foreground text-background hover:bg-foreground/85">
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
