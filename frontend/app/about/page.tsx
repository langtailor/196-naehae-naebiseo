import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { ProjectVideo } from "@/components/project-video";
import { langkeepUrl, leadProjects, studentImage, studentProjects, teacherImage, type StudentProject } from "@/lib/about-projects";
import langkeepHero from "@/public/images/langkeep-project-learning.webp";
import naebiseoHero from "@/public/logo/langkeep_education_hero.png";

export const metadata = { title: "내비서 소개 · Naebiseo" };

function SectionHeading({ id, image, height, title, children }: { id: string; image: string; height: number; title: string; children: ReactNode }) {
  return (
    <div className="grid items-center justify-items-center gap-4 text-center text-balance md:grid-cols-[minmax(114px,1fr)_auto_minmax(114px,1fr)] md:gap-6">
      <Image src={image} alt="" width={560} height={height} unoptimized className="h-20 w-auto md:h-[123px] md:justify-self-end" />
      <div>
        <h2 id={id} className="text-2xl font-bold tracking-tight md:text-[34px] md:leading-tight">{title}</h2>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

function StudentCard({ project }: { project: StudentProject }) {
  const awardClass = "relative z-10 mt-2 self-start rounded-md border border-red-600 px-2.5 py-1 text-xs leading-5 font-medium text-red-600 dark:border-red-400 dark:text-red-400";
  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white transition-colors focus-within:bg-[#ededed] hover:bg-[#ededed] dark:bg-[#2e2e2e] dark:focus-within:bg-[#2a2a2a] dark:hover:bg-[#2a2a2a]">
      {project.youtubeId ? (
        <ProjectVideo title={project.title} image={project.image} youtubeId={project.youtubeId} />
      ) : (
        <div className="relative aspect-video bg-background">
          <Image src={project.image} alt="" fill unoptimized className="object-contain" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-[18px]">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-bold">
          {project.category}
          <span className="text-[10px] font-medium text-muted-foreground">{project.source}</span>
        </p>
        <h3 className="mt-3 text-lg leading-normal font-semibold tracking-tight">{project.title}</h3>
        {project.award && (project.award.path
          ? <a href={`${langkeepUrl}${project.award.path}`} target="_blank" rel="noopener noreferrer" className={`${awardClass} hover:underline`}>{project.award.label}</a>
          : <span className={awardClass}>{project.award.label}</span>)}
        <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">{project.description}</p>
        {project.team && <p className="mt-2.5 text-[11px] text-muted-foreground">직접 기획·구현 · {project.team}</p>}
        <ul aria-label="주요 기술" className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
          {project.tags.map(tag => <li key={tag} className="rounded bg-background px-2 py-1">{tag}</li>)}
        </ul>
        <a
          href={`${langkeepUrl}${project.path}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} 프로젝트 상세보기`}
          className="mt-auto flex min-h-11 items-center gap-2 pt-3.5 text-[13px] font-bold after:absolute after:inset-0 hover:underline"
        >
          프로젝트 상세보기 <ArrowRight aria-hidden className="size-[15px]" />
        </a>
      </div>
    </article>
  );
}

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
          아래 수강생 프로젝트에서는 수강생이 직접 기획하고 구현한 결과물을 볼 수 있습니다.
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

      <section aria-labelledby="student-projects-title" className="mt-20 md:mt-32">
        <SectionHeading id="student-projects-title" image={studentImage} height={613} title="수강생이 직접 기획하고 구현한 프로젝트">
          무엇을 만들었는지 보고, 우리 업무에 적용할 구조와 검토할 조건을 찾아보세요.
        </SectionHeading>
        <div className="mt-7 grid gap-5 md:grid-cols-3 md:gap-6">
          {studentProjects.map(project => <StudentCard key={project.path} project={project} />)}
        </div>
        <p className="mt-6 max-w-[650px] text-xs leading-relaxed text-muted-foreground">
          적용 아이디어는 검토의 출발점입니다. 공개·더미 데이터로 배우고, 실제 데이터는 보안 검토 후 자기 환경에서 연결합니다.
        </p>
      </section>
    </main>
  );
}
