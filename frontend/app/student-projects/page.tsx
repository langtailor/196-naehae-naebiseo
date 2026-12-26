import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { ProjectVideo } from "@/components/project-video";
import { SectionHeading } from "@/components/section-heading";
import { langkeepUrl, studentImage, studentProjects, type StudentProject } from "@/lib/about-projects";

export const metadata = { title: "수강생 프로젝트 · Naebiseo" };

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
        <h2 className="mt-3 text-lg leading-normal font-semibold tracking-tight">{project.title}</h2>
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

export default function StudentProjectsPage() {
  return (
    <main className="mx-auto w-[calc(100%-2.5rem)] max-w-[1120px] flex-1 pb-16 font-sans break-keep">
      <DetailBreadcrumb title="수강생 프로젝트" />
      <section aria-labelledby="student-projects-title">
        <SectionHeading as="h1" id="student-projects-title" image={studentImage} height={613} title="수강생이 직접 기획하고 구현한 프로젝트">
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
