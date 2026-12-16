"use client";

import { useState } from "react";
import { Cctv } from "lucide-react";
import hero from "@/assets/seoul-cctv-hero-pixel.png";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { DataExploration } from "./data-exploration";
import { CollectionCards } from "./collection-cards";
import { ProjectArchitecture } from "./project-architecture";
import { DesignPatterns } from "./design-patterns";
import { OptimizationAlgorithms } from "./optimization-algorithms";
import { ProjectHero } from "@/components/project-hero";

const steps = [
  { id: "collection", number: "01", title: "데이터 수집" },
  { id: "exploration", number: "02", title: "데이터 탐색" },
  {
    id: "preparation", number: "03", title: "데이터 진단 및 전처리",
    cards: [
      ["기준 시점", "연도 통일"],
      ["지역 표기", "자치구명 정리"],
      ["수치 변환", "쉼표 제거"],
      ["병합 결과", "누락·중복 확인"],
    ],
    guide: "같은 연도의 자료를 골라 자치구명을 맞춰 보세요. 경찰서 관할과 자치구 경계가 다르면 별도로 집계하고, 값이 비어 있는 지역은 0건인 지역과 구분하세요.",
  },
  { id: "architecture", number: "04", title: "프로젝트 아키텍처" },
  { id: "patterns", number: "05", title: "추천 디자인 패턴" },
  { id: "optimization", number: "06", title: "Strategy 패턴에 추가할 최적화 알고리즘" },
  {
    id: "comparison", number: "07", title: "자치구별 지표 비교",
    cards: [
      ["CCTV 밀도", "인구 1천 명당"],
      ["범죄 발생", "인구 1만 명당"],
      ["경찰서별 검거율", "검거 ÷ 발생 × 100"],
      ["비교 기준", "동일 기간·지역"],
    ],
    guide: "자치구별 CCTV 대수를 인구로 나눈 뒤 1,000을 곱해 비교해 보세요. 설치 대수와 범죄 발생 건수가 함께 변하더라도 두 지표만으로 인과관계를 판단할 수는 없습니다.",
  },
  {
    id: "mapping", number: "08", title: "Folium 지도 시각화",
    cards: [
      ["경계 데이터", "GeoJSON"],
      ["연결 기준", "자치구 코드"],
      ["색상 기준", "인구 대비 지표"],
      ["지역별 정보", "툴팁"],
    ],
    guide: "Folium에서 자치구 경계와 지표를 연결해 단계구분도를 만들어 보세요. CCTV 밀도와 범죄 발생률을 각각 지도에 표시하고 지역별 분포를 비교해 보세요.",
  },
] as const;

const groups = [
  { title: "데이터 준비", steps: steps.slice(0, 3) },
  { title: "설계와 최적화", steps: steps.slice(3, 6) },
  { title: "분석과 시각화", steps: steps.slice(6) },
];

export default function SeoulCctvPage() {
  const [current, setCurrent] = useState<(typeof steps)[number]>(steps[0]);

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <DetailBreadcrumb title="서울 CCTV" />
      <ProjectHero
        image={hero}
        alt="경찰관과 CCTV 사이로 한강과 남산 서울타워의 야경이 펼쳐지는 픽셀 아트"
        name="서울 CCTV"
        contentsId="seoul-cctv-contents"
        groups={groups}
        current={current}
        onSelect={step => {
          setCurrent(step);
          document.getElementById("seoul-cctv-contents")?.scrollIntoView();
        }}
      />
      <section aria-labelledby="seoul-cctv-title" className="mt-6 min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center text-primary min-[375px]:size-[72px]">
              <Cctv aria-hidden className="size-10 min-[375px]:size-12" strokeWidth={1.6} />
            </span>
            <div>
              <h1 id="seoul-cctv-title" className="text-xl font-bold text-balance break-keep sm:text-2xl">내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?</h1>
              <p className="text-sm text-muted-foreground">Seoul CCTV · Data Analysis Project</p>
            </div>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">실습 프로젝트 02</span>
        </header>
        {steps.map(step => (
          <section key={step.id} id={step.id} hidden={step.id !== current.id} className="mt-5">
            <h2 className="mb-4 text-xl font-bold">{step.number} {step.title}</h2>
            {step.id === "collection" ? (
              <CollectionCards />
            ) : step.id === "exploration" ? (
              <DataExploration />
            ) : step.id === "architecture" ? (
              <ProjectArchitecture />
            ) : step.id === "patterns" ? (
              <DesignPatterns />
            ) : step.id === "optimization" ? (
              <OptimizationAlgorithms />
            ) : (
              <>
                <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {step.cards.map(([label, value]) => (
                    <div key={label} className="rounded-2xl border bg-muted p-3 break-keep">
                      <dt className="text-sm text-muted-foreground">{label}</dt>
                      <dd className="mt-1 text-lg font-bold sm:text-xl">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-5 text-sm leading-6 break-keep text-muted-foreground">{step.guide}</p>
              </>
            )}
          </section>
        ))}
      </section>
    </main>
  );
}
