"use client";

import Image from "next/image";
import { useState } from "react";
import hero from "@/assets/saju-hero-pixel.png";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { ProjectHero } from "@/components/project-hero";
import { Analysis, examples, Report, SamplePicker } from "./examples";
import { PwaLesson } from "../pwa-lesson";
import { ManagementLink } from "../management-link";
import { Lesson, ProgramFlow, GeminiGuide } from "./lessons";

const steps = [
  { id: "overview", number: "01", title: "프로젝트 소개와 실행 흐름" },
  { id: "birth", number: "02", title: "양력 생년월일과 생시 입력" },
  { id: "calendar", number: "03", title: "만세력과 데이터 전처리" },
  { id: "rules", number: "04", title: "음양오행과 규칙 설계" },
  { id: "pillars", number: "05", title: "사주팔자와 십성 분석" },
  { id: "architecture", number: "06", title: "프로젝트 아키텍처" },
  { id: "patterns", number: "07", title: "추천 디자인 패턴" },
  { id: "annual", number: "08", title: "2027년 세운 분석과 Gemini 신년운세" },
  { id: "pwa", number: "09", title: "PWA 설치와 배포" },
] as const;

const groups = [
  { title: "입력과 만세력", steps: steps.slice(0, 3) },
  { title: "규칙 분석과 설계", steps: steps.slice(3, 6) },
  { title: "설계와 AI 해석·배포", steps: steps.slice(6) },
];

export default function SajuPage() {
  const [current, setCurrent] = useState<(typeof steps)[number]>(steps[0]);
  const [sample, setSample] = useState(examples[0]);

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <DetailBreadcrumb title="사주팔자" parent={{ href: "/persona", title: "Persona" }} />
      <ProjectHero image={hero} alt="별이 빛나는 밤에 로봇이 금빛 별자리 판을 살펴보는 도트 그림"
        name="사주한입" contentsId="saju-contents" groups={groups} current={current}
        onSelect={step => {
          setCurrent(step);
          document.getElementById("saju-contents")?.scrollIntoView();
        }}
      />
      <section aria-labelledby="saju-title" className="mt-6 min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div className="flex items-center gap-3">
            <Image src="/images/사주한입/사주-아이콘.png" alt="" width={104} height={104}
              className="-m-4 w-20 shrink-0 drop-shadow-sm min-[375px]:w-[104px]" />
            <div>
              <h1 id="saju-title" className="text-xl font-bold text-balance break-keep sm:text-2xl">내 생년월일시에는 어떤 사주가 담겨 있을까?</h1>
              <p className="text-sm text-muted-foreground">Saju · Rule-Based AI Project</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ManagementLink />
            <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">실습 프로젝트 03</span>
          </div>
        </header>
        {steps.map(({ id, number, title }) => (
          <section id={id} key={id} hidden={id !== current.id} className="mt-5 space-y-4 text-sm leading-6 break-keep">
            <h2 className="text-xl font-bold">{number} {title}</h2>
            {id === "overview" && <ProgramFlow />}
            {(id === "birth" || id === "pillars") && <SamplePicker sample={sample} onSelect={setSample} />}
            {id === "pillars" && <Analysis sample={sample} />}
            {(id === "calendar" || id === "rules" || id === "architecture" || id === "patterns") && <Lesson topic={id} />}
            {id === "annual" && (
              <>
                <Analysis sample={sample} annual />
                <GeminiGuide />
                <Report key={sample.date + sample.time} sample={sample} />
              </>
            )}
            {id === "pwa" && <PwaLesson />}
          </section>
        ))}
      </section>
    </main>
  );
}
