import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import pairs from "@/public/images/seoul-data/crime-pairs.png";
import counts from "@/public/images/seoul-data/crime-counts.png";
import rates from "@/public/images/seoul-data/crime-rates.png";
import density from "@/public/images/seoul-data/crime-density.png";
import clearance from "@/public/images/seoul-data/crime-clearance.png";
import intensity from "@/public/images/seoul-data/crime-intensity.png";

const sources = [
  ["범죄", "125행", "시군구", "자치구별 5개 범죄 유형을 열로 펼치고 발생·검거 건수를 구분합니다."],
  ["CCTV", "25행", "구분", "‘계’와 하단 주석을 제외하고 2021년 누적 설치 대수만 남깁니다."],
  ["인구", "26행", "구명", "서울시 합계 ‘계’를 빼고 자치구별 인구수 25개를 남깁니다."],
];

export function DataPreparation() {
  return (
    <div className="space-y-6 text-sm leading-6 break-keep">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["공통 기준연도", "2021년"], ["병합 결과", "25개 구"], ["누락된 구", "0개"], ["중복된 구", "0개"]].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-muted p-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">1. 자료마다 한 행이 뜻하는 범위 맞추기</h3>
        <p>02의 세 파일에서 공통으로 제공하는 가장 최근 연도인 2021년을 선택합니다. 범죄 자료를 그대로 병합하면 같은 구의 인구와 CCTV 대수가 다섯 번씩 반복됩니다. 먼저 자치구당 한 행으로 정리하세요.</p>
        <div className="overflow-hidden rounded-2xl border">
          <Table aria-label="2021년 자료별 전처리">
            <TableHeader className="bg-secondary">
              <TableRow>{["자료", "대상", "지역 열", "처리 방법"].map(label => <TableHead key={label}>{label}</TableHead>)}</TableRow>
            </TableHeader>
            <TableBody>
              {sources.map(([name, size, key, action]) => (
                <TableRow key={name}>
                  <TableCell>{name}</TableCell><TableCell>{size}</TableCell><TableCell>{key}</TableCell>
                  <TableCell className="min-w-48 py-3 whitespace-normal">{action}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">2. 병합 전에 결측과 중복 확인하기</h3>
        <p>세 자료의 지역 열을 district로 통일하고 양끝 공백을 지웁니다. 숫자에 쉼표가 있으면 제거한 뒤 숫자형으로 변환합니다. 빈칸은 0건과 구분하고, 같은 구와 범죄 유형이 두 번 나오면 원본을 확인합니다.</p>
        <p>전체 범죄 자료에서 발견한 빈칸 3개는 2017년과 2020년에 있습니다. 2021년에는 25개 구 모두 5개 유형의 발생·검거 건수가 있어 값을 대체하지 않았습니다.</p>
        <div className="rounded-2xl border bg-muted p-4">
          <h4 className="font-semibold">병합 예시 · 송파구</h4>
          <p className="my-2 text-muted-foreground">강간·강제추행 247건 + 강도 7건 + 살인 3건 + 절도 2,024건 + 폭력 2,433건</p>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["발생", "4,714건"], ["검거", "3,266건"], ["CCTV", "2,520대"], ["인구", "663,965명"]].map(([name, value]) => (
              <div key={name}><dt className="text-muted-foreground">{name}</dt><dd className="font-semibold">{value}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">3. 05에서 비교할 지표 만들기</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["CCTV 밀도", "설치 대수 ÷ 인구 × 1,000", "인구 1천 명당 3.80대"],
            ["범죄 발생률", "발생 건수 ÷ 인구 × 10,000", "인구 1만 명당 71.00건"],
            ["전체 검거율", "검거 건수 합 ÷ 발생 건수 합 × 100", "3,266 ÷ 4,714 × 100 ≈ 69.28%"],
            ["유형별 발생 지수", "발생 건수 ÷ 해당 유형의 25개 구 최댓값", "강도 7건 ÷ 25건 = 0.28"],
          ].map(([title, formula, example]) => (
            <div key={title} className="rounded-2xl border p-4">
              <h4 className="font-semibold">{title}</h4>
              <p>{formula}</p><p className="text-muted-foreground">송파구 · {example}</p>
            </div>
          ))}
        </div>
        <p>발생 지수는 범죄 유형별 규모 차이를 줄이기 위한 값입니다. 인구를 반영한 발생률과 구분하세요. 검거율은 발생 건수가 0이면 계산하지 않고, 100%를 넘더라도 원래 값을 보존합니다.</p>
      </section>
    </div>
  );
}

export const scatterplots = [
  { label: "범죄 유형 간 관계", image: pairs, note: "강도·살인·폭력의 발생 지수를 비교합니다. 대각선은 구별 지수의 분포이고 나머지는 두 유형의 관계입니다. 강도와 폭력의 상관계수는 +0.78입니다." },
  { label: "인구·CCTV와 발생", image: counts, note: "살인과 강도의 발생 지수를 인구수, CCTV 대수와 비교합니다. 강도 발생 지수와의 상관계수는 인구수 +0.30, CCTV 대수 +0.66입니다." },
  { label: "인구·CCTV와 검거율", image: rates, note: "살인·폭력 검거율(%)과 인구수, CCTV 대수를 비교합니다. CCTV 대수와 살인 검거율의 상관계수는 +0.02로 선형 관계가 거의 보이지 않습니다." },
  { label: "인구 보정 전후", image: density, note: "CCTV 대수와 5대 범죄 발생 건수의 상관계수는 +0.61입니다. 인구 1천 명당 CCTV 대수와 1만 명당 발생 건수로 바꾸면 +0.66입니다." },
];

export const heatmaps = [
  { label: "유형별 검거율", image: clearance, note: "전체 검거율 순으로 정렬했습니다. 단위는 %이며 색상은 100%에서 가장 밝아집니다. 100%를 넘는 8개 셀도 수치는 그대로 표시합니다." },
  { label: "유형별 발생 지수", image: intensity, note: "유형별 최댓값을 1로 두고 밝을수록 발생 건수가 많게 표시했습니다. 종합은 다섯 지수의 단순 평균이며 이 값이 큰 구부터 정렬했습니다." },
];

export function ChartPicker({ charts, title }: {
  charts: { label: string; image: StaticImageData; note: string }[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  const { label, image, note } = charts[active];

  return (
    <div className="space-y-3">
      <div role="group" aria-label={title} className="flex flex-wrap gap-2">
        {charts.map((chart, index) => (
          <Button key={chart.label} type="button" size="sm" variant={active === index ? "default" : "outline"}
            aria-pressed={active === index} onClick={() => setActive(index)}>
            {chart.label}
          </Button>
        ))}
      </div>
      <figure className="rounded-2xl border bg-muted p-3 sm:p-5">
        <figcaption aria-live="polite" className="mb-4">{note}</figcaption>
        <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={label + " 그래프 확대 (새 탭)"}
          className="mx-auto block max-w-3xl overflow-hidden rounded-2xl">
          <Image src={image} alt={"2021년 서울 25개 구 " + label} unoptimized className="h-auto w-full" />
        </a>
        <p className="mt-2 text-center text-xs text-muted-foreground">그래프를 선택하면 새 탭에서 확대할 수 있습니다.</p>
      </figure>
    </div>
  );
}

export function DistrictComparison() {
  return (
    <div className="space-y-7 text-sm leading-6 break-keep">
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">1. 산점도로 상관관계 읽기</h3>
        <p>04에서 정리한 2021년 서울 25개 구를 비교합니다. 점 하나는 자치구 한 곳, 선은 선형 회귀선, 음영은 회귀선의 95% 신뢰구간입니다.</p>
        <p>피어슨 상관계수 r이 +1에 가까우면 두 값이 함께 커지고, −1에 가까우면 한 값이 커질 때 다른 값은 작아지는 경향이 있습니다. 0에 가까울수록 선형 관계가 약합니다.</p>
        <ChartPicker charts={scatterplots} title="상관관계 비교 항목" />
        <p><strong>상관관계와 인과관계</strong> · 사건이 많은 곳에 CCTV를 더 설치했을 수도 있습니다. 한 해의 상관계수만으로 설치 효과를 판단할 수 없습니다. 설치 전후의 변화와 유동인구 등 다른 요인을 함께 살펴보세요.</p>
      </section>
      <section className="space-y-3 border-t pt-6">
        <h3 className="text-lg font-semibold">2. 히트맵으로 25개 구 비교하기</h3>
        <p>행은 자치구, 열은 범죄 유형입니다. 같은 열을 위아래로 읽고 두 화면에서 구별 순서가 어떻게 달라지는지 확인하세요.</p>
        <ChartPicker charts={heatmaps} title="히트맵 지표" />
        <p><strong>종로구의 485.3%는 왜 나올까요?</strong> 강간·강제추행 발생 156건에 검거 757건을 나눈 값입니다.
          <a className="underline underline-offset-4" href="https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do">서울시 통계</a>는 경찰관서 주소지 기준이며 서울지방경찰청의 검거 건수도 종로구에 포함합니다. 이 비율을 개별 사건의 해결 확률로 해석하지 마세요.</p>
      </section>
      <div className="space-y-2 rounded-2xl border bg-muted p-4">
        <h3 className="font-semibold">어떤 구에 먼저 배분할까요?</h3>
        <p>인구 대비 발생률 40%, CCTV 부족도 30%, 인구수 20%, 검거율 보완 필요도 10%로 가중치를 정해 봅시다. 각 지표의 최솟값을 0, 최댓값을 1로 맞추고, CCTV 밀도와 검거율은 낮을수록 점수가 높도록 1에서 뺍니다.</p>
        <p>각 점수에 가중치를 곱해 더한 값이 구별 치안 수요 점수입니다. 가중치는 실습용 가정입니다. 비중을 바꾸면 어느 구의 우선순위가 달라질까요?</p>
      </div>
      <p className="text-muted-foreground">자료는 01의 서울시 공개 파일을 사용했습니다. <a className="underline underline-offset-4" href="https://puppy-foot-it.tistory.com/155">Seaborn 범죄 분석 실습</a>을 참고해 2021년 기준으로 다시 그렸습니다.</p>
    </div>
  );
}
