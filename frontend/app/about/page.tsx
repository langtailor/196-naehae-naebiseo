import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { SectionHeading } from "@/components/section-heading";
import { langkeepUrl, leadProjects, teacherImage } from "@/lib/about-projects";
import langkeepHero from "@/public/images/langkeep-project-learning.webp";
import naebiseoHero from "@/public/logo/langkeep_education_hero.png";

export const metadata = { title: "내비서 소개 · Naebiseo" };

export default function AboutPage() {
  return (
    <main className="mx-auto w-[calc(100%-2.5rem)] max-w-[1120px] flex-1 pb-16 font-sans break-keep">
      <DetailBreadcrumb title="내비서 소개" />
      <section aria-labelledby="langkeep-title" className="text-center text-balance">
        <Image
          src={langkeepHero}
          alt="휴머노이드 강사가 AI 서비스 개발 과정을 설명하고 수강생이 노트북으로 실습하는 모습"
          preload
          sizes="(min-width: 1160px) 1120px, calc(100vw - 40px)"
          className="h-auto w-full rounded-2xl"
        />
        <h2 id="langkeep-title" className="mt-[18px] text-[56px] leading-[1.12] font-black tracking-tighter md:text-[84px]">랭킵</h2>
        <p lang="en" className="mt-[18px] text-sm font-bold tracking-widest text-muted-foreground md:text-base">PROJECT-BASED LEARNING</p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight md:text-[40px] md:leading-[1.3]">실전 프로젝트로 배우는 AI</p>
        <p className="mt-2 font-medium text-muted-foreground md:text-[23px]">실제로 작동하는 서비스를 직접 만들며 배웁니다.</p>
        <p className="mt-12 text-sm font-bold text-muted-foreground md:text-base">현재 진행 중인 실습 프로젝트</p>
        <h2 className="mt-1 text-2xl font-bold md:text-[32px] md:leading-normal">내비서 AI 에이전트</h2>
        <a
          href={`${langkeepUrl}/cases/naebiseo`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3.5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-foreground px-7 font-bold text-background hover:bg-foreground/85"
        >
          프로젝트 개발 과정 <ArrowUpRight aria-hidden className="size-4" />
        </a>
        <p className="mt-3 text-sm text-muted-foreground">수강생을 위한 교육용 데모 프로젝트입니다.</p>
      </section>

      <section aria-labelledby="about-title" className="mt-20 text-center text-balance md:mt-28">
        {/* Show only the illustrated cards between the original image's two text blocks. */}
        <div className="relative mx-auto aspect-[2.8] w-full max-w-3xl overflow-hidden">
          <Image
            src={naebiseoHero}
            alt="내비서 로봇이 컴퓨터로 일하고 보고서를 건네는 모습과 커피가 놓인 책상"
            sizes="(min-width: 808px) 1152px, calc(150vw - 60px)"
            className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none"
          />
        </div>
        <h1 id="about-title" className="mt-[18px] text-[56px] leading-[1.12] font-black tracking-tighter md:text-[84px]">내비서</h1>
        <p lang="en" className="mt-3 font-medium text-muted-foreground md:text-[23px]">My AI, Working My Way</p>
      </section>

      <section aria-labelledby="lead-projects-title" className="mt-20 md:mt-32">
        <SectionHeading id="lead-projects-title" image={teacherImage} height={747} title="강사가 직접 만든 리드 프로젝트">
          Taylor가 강의 중 직접 만들고 시연한 교육용 프로젝트입니다.<br />
          <Link href="/student-projects" className="font-medium text-foreground underline underline-offset-4">수강생 프로젝트</Link>에서는 수강생이 직접 기획하고 구현한 결과물을 볼 수 있습니다.
        </SectionHeading>
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-3 md:gap-x-5 md:gap-y-7">
          {leadProjects.map(project => (
            <a
              key={project.path}
              href={`${langkeepUrl}${project.path}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-0 flex-col items-center gap-3.5 rounded-2xl px-3 py-4 text-center hover:bg-foreground/7 focus-visible:bg-foreground/7"
            >
              <Image src={project.image} alt="" width={560} height={314} unoptimized className="h-auto w-full max-w-[220px] rounded-lg" />
              <span className="grid gap-1 text-xs leading-normal text-muted-foreground">
                <strong className="text-[15px] text-foreground underline-offset-4 group-hover:underline group-focus-visible:underline">{project.title}</strong>
                <span>{project.subtitle}</span>
                <span>{project.detail}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
