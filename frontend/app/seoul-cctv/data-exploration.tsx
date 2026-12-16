import { ArrowDown, Camera, ShieldAlert, Users } from "lucide-react";

// 01의 서울시 공개 파일에서 제목·헤더·주석을 뺀 데이터 기준. 인구의 서울시 합계는 집계 시 제외한다.
const profiles = [
  {
    name: "Crime", label: "범죄 현황", icon: ShieldAlert,
    period: "2014~2021년", shape: "1,000행 × 5열",
    key: "기준년 · 시군구 · 범죄별",
    fields: "발생(건), 검거(건)",
    missing: "발생 1개 · 검거 2개",
    sample: "발생 80,445건 · 검거 58,012건",
    guide: "2021년 125행을 자치구별로 묶어 5개 범죄 유형의 발생 건수와 검거 건수를 각각 더합니다.",
  },
  {
    name: "CCTV", label: "설치 현황", icon: Camera,
    period: "2015~2025년", shape: "25행 × 13열",
    key: "구분(자치구)",
    fields: "연도별 누적 설치 대수",
    missing: "없음",
    sample: "누적 74,408대",
    guide: "서울시 합계인 ‘계’ 행을 제외한 25개 구의 자료입니다. 매년 누적한 값이므로 2021년 열만 사용합니다.",
  },
  {
    name: "Population", label: "등록인구", icon: Users,
    period: "1991~2025년", shape: "898행 × 7열",
    key: "통계연도 · 구명",
    fields: "세대수, 인구수, 남녀 인구수",
    missing: "없음",
    sample: "등록인구 9,736,027명",
    guide: "2021년 26행에서 서울시 합계인 ‘계’를 빼고 25개 구의 인구수를 사용합니다. 남녀 인구수의 합과 대조해 보세요.",
  },
];

const metrics = ["범죄 발생률", "범죄 검거율", "인구 대비 CCTV 비율", "CCTV와 범죄의 상관관계"];

export function DataExploration() {
  return (
    <div className="break-keep">
      <h3 className="mb-3 text-lg font-semibold">최종 프로젝트 데이터 분석 구조</h3>
      <figure aria-label="서울시 범죄 데이터 분석 과정" className="rounded-2xl border p-2 text-center sm:p-4">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {profiles.map(({ name, label, icon: Icon }) => (
            <div key={name} className="rounded-2xl bg-[#e8effc] py-4 text-slate-950">
              <Icon aria-hidden className="mx-auto mb-2 size-5 text-blue-700 sm:size-6" />
              <div className="text-xs font-semibold sm:text-base">{name}</div>
              <div className="mt-1 text-xs text-slate-600 sm:text-sm">{label}</div>
            </div>
          ))}
        </div>
        <div aria-hidden className="relative mx-auto mt-2 h-9 w-2/3 text-muted-foreground">
          <div className="h-3 border-x border-b border-current" />
          <div className="absolute top-0 left-1/2 h-5 border-l border-current" />
          <ArrowDown className="absolute top-4 left-1/2 size-4 -translate-x-1/2" />
        </div>
        <div className="py-3">
          <p className="font-semibold">Data Preprocessing</p>
          <p className="mt-1 text-sm text-muted-foreground">컬럼 정리 · 자치구 이름 통일 · 결측치 처리</p>
        </div>
        <ArrowDown aria-hidden className="mx-auto my-4 size-4" />
        <div className="space-y-1 rounded-2xl border bg-secondary p-4">
          <p className="font-semibold">Data Merge</p>
          <p className="text-sm text-muted-foreground">자치구를 공통 키로 병합</p>
          <code className="inline-block rounded bg-background px-2 py-0.5 break-all text-xs sm:text-sm">{'pd.merge(crime, cctv, on="district").merge(population, on="district")'}</code>
        </div>
        <ArrowDown aria-hidden className="mx-auto my-4 size-4" />
        <div className="rounded-2xl bg-[#e4f4eb] p-3 text-slate-950">
          <p className="font-semibold">서울시 범죄 데이터 분석</p>
          <p className="mt-1 text-sm text-slate-600">25개 자치구 통합 데이터</p>
        </div>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {metrics.map(metric => <li key={metric} className="rounded-2xl border p-2">{metric}</li>)}
        </ul>
      </figure>

      <div className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
        <p>같은 연도의 자료를 고른 뒤 자치구 이름을 맞추고 각 자료를 자치구당 한 행으로 정리합니다. 자치구명(district)으로 병합한 뒤 25개 구가 한 번씩 나오는지 확인하세요.</p>
        <p><strong className="text-foreground">해석할 때 주의하세요.</strong> 공식 범죄 통계는 경찰관서 주소지를 기준으로 자치구를 분류하므로 실제 사건 발생지와 다를 수 있습니다. CCTV 설치 대수와 범죄 발생률 사이에 상관관계가 있어도 인과관계를 단정할 수 없습니다.</p>
      </div>

      <h3 className="mt-8 border-t pt-6 text-lg font-semibold">데이터별 프로파일링</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        01의 공개 파일을 기준으로 집계한 예시입니다. 범죄 자료가 2021년까지여서 세 자료의 공통 기간 중 가장 최근인 2021년을 비교합니다. 2025년으로 분석하려면 해당 연도의 범죄 자료가 추가로 필요합니다.
      </p>
      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        {profiles.map(({ name, label, icon: Icon, period, shape, key, fields, missing, sample, guide }) => (
          <article key={name} className="flex flex-col rounded-2xl border bg-muted p-4 text-sm">
            <h4 className="flex items-center gap-2 text-base font-semibold">
              <Icon aria-hidden className="size-5" />{name} · {label}
            </h4>
            <dl className="my-3 divide-y">
              {[
                ["기간", period], ["크기", shape], ["행 구분 기준", key],
                ["주요 수치", fields], ["결측값", missing], ["중복 행", "0행"],
              ].map(([term, value]) => (
                <div key={term} className="flex justify-between gap-2 py-2">
                  <dt className="shrink-0 text-muted-foreground">{term}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mb-4 leading-6 text-muted-foreground">{guide}</p>
            <p className="mt-auto rounded-2xl bg-secondary p-3 font-semibold">
              <span className="mb-1 block text-xs text-muted-foreground">2021년 서울시 합계</span>{sample}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
