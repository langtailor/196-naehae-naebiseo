"use client";

import Image from "next/image";
import { Geocoding } from "./geocoding";
import { SimulationForm } from "./simulation-form";
import { SeoulMap } from "./seoul-map";
import { useState } from "react";
import hero from "@/assets/seoul-cctv-hero-pixel.png";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { DataPreparation, DistrictComparison } from "./district-analysis";
import { DataExploration } from "./data-exploration";
import { CollectionCards } from "./collection-cards";
import { ProjectArchitecture } from "./project-architecture";
import { DesignPatterns, AgentOutlook } from "./design-patterns";
import { OptimizationAlgorithms } from "./optimization-algorithms";
import { ProjectHero } from "@/components/project-hero";

const steps = [
  { id: "collection", number: "01", title: "데이터 수집" },
  { id: "exploration", number: "02", title: "데이터 탐색" },
  { id: "geocoding", number: "03", title: "Geocoding API 실습 (선택)" },
  { id: "preparation", number: "04", title: "데이터 진단 및 전처리" },
  { id: "comparison", number: "05", title: "자치구별 지표 비교" },
  { id: "architecture", number: "06", title: "프로젝트 아키텍처" },
  { id: "patterns", number: "07", title: "추천 디자인 패턴" },
  { id: "optimization", number: "08", title: "Strategy 패턴에 추가할 최적화 알고리즘" },
  { id: "mapping", number: "09", title: "Folium 지도 시각화" },
] as const;

const groups = [
  { title: "데이터 준비", steps: steps.slice(0, 3) },
  { title: "데이터 분석 및 설계", steps: steps.slice(3, 6) },
  { title: "최적화 및 시각화", steps: steps.slice(6) },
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
            <Image
              src="/images/seoul-data/CCTV.png"
              alt=""
              width={104}
              height={104}
              className="-m-4 w-20 shrink-0 scale-[0.67] drop-shadow-sm min-[375px]:w-[104px]"
            />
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
            ) : step.id === "preparation" ? (
              <DataPreparation />
            ) : step.id === "architecture" ? (
              <ProjectArchitecture />
            ) : step.id === "patterns" ? (
              <DesignPatterns />
            ) : step.id === "optimization" ? (
              <OptimizationAlgorithms />
            ) : step.id === "geocoding" ? (
              <Geocoding />
            ) : step.id === "comparison" ? (
              <DistrictComparison />
            ) : (
              <div className="mx-auto max-w-3xl space-y-6">
                <SimulationForm />
                <figure>
                  <SeoulMap />
                  <figcaption className="mt-3 text-sm leading-6 break-keep text-muted-foreground">
                    Folium 지도와 같은 자치구별 지표입니다. 범죄·검거는 2021년, CCTV·인구는 2025년 기준입니다.
                  </figcaption>
                </figure>
                <AgentOutlook />
              </div>
            )}
          </section>
        ))}
      </section>
    </main>
  );
}
