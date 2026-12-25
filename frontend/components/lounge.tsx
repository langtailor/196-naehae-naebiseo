import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Grid2X2, PanelsTopLeft, Sparkles, Terminal } from "lucide-react";
import { projects } from "@/lib/projects";
import type { Session } from "@/lib/store";
import { OfficePopover, toolMenus } from "./office-popover";
import hero from "@/public/logo/langkeep_education_hero.png";

export function ProjectMenu() {
  return (
    <>
      {/* 칠판 윗변의 중점 (195, 325)에 버튼 중심을 맞춘다. */}
      <button type="button" popoverTarget="lounge-projects" aria-haspopup="dialog"
        className="absolute left-[11.67%] top-[34.56%] flex min-h-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-teal-700/50 bg-background px-2 text-[clamp(11px,1.15cqw,14px)] font-semibold text-foreground shadow-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-teal-600">
        <PanelsTopLeft size={14} /> 실습 프로젝트
      </button>
      <OfficePopover id="lounge-projects" title="실습 프로젝트">
        <ProjectLinks />
      </OfficePopover>
    </>
  );
}

function ProjectLinks() {
  return (
    <nav aria-label="실습 프로젝트" className="col-span-2 text-[13px] font-semibold text-[#302a27]">
      {projects.slice(0, 5).map(project => (
        <Link key={project.href} href={project.href} className="flex min-h-7 items-center gap-2 rounded px-1 hover:bg-[#d9f5e9]">
          <Image src={project.icon} alt="" width={24} height={24} className="size-6 object-contain" />
          {project.name}
          <span className="ml-auto text-[11px] font-medium text-[#755940]">{project.category}</span>
        </Link>
      ))}
      <Link href="/projects" className="mt-1 flex items-center justify-between border-t border-dashed border-[#d5c5a4] px-1 pt-1 pb-0.5 text-[#126852] hover:underline">
        전체 프로젝트 보기 <ArrowRight size={15} />
      </Link>
    </nav>
  );
}

const control = "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold hover:bg-muted sm:px-4 sm:text-sm";

export function LoungeHeader({ role }: { role: Session["role"] | null }) {
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3 sm:px-3">
        <div className="flex w-full items-center justify-between gap-4 md:w-auto">
          <h1 id="agent-office-title" className="text-lg font-bold tracking-tight sm:text-xl">
            <span className="mr-2 text-primary" aria-hidden>✦</span>에이전트 라운지
          </h1>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto">
          {Object.values(toolMenus).map(({ id, name }) => (
            <button key={id} type="button" popoverTarget={id} className={control}>
              {id === toolMenus.ai.id ? <Sparkles size={15} /> : <Terminal size={15} />} {name}
            </button>
          ))}
          <button type="button" popoverTarget="lang-utilities" className={control}>
            <Grid2X2 size={15} /> 랭 유틸리티
          </button>
        </div>
      </div>
      <Link href="/about" className="group relative z-10 mx-auto flex w-full max-w-72 flex-col items-center gap-1 rounded-lg text-sm font-semibold lg:absolute lg:top-13 lg:left-3 lg:mx-0 lg:w-[28vw] lg:max-w-96">
        <span className="relative block aspect-[2.8] w-full overflow-hidden">
          <Image src={hero} alt="" sizes="(min-width: 1372px) 576px, (min-width: 1024px) 42vw, 432px"
            className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none" />
        </span>
        <span className="flex items-center gap-1 group-hover:underline">내비서 소개 <ArrowRight size={14} /></span>
      </Link>
      {!role && (
        <OfficePopover id="lounge-login" title="로그인이 필요합니다">
          <div className="col-span-2 border-t border-dashed border-[#d5c5a4] pt-3">
            강의실은 수강생과 강사가 이용할 수 있어요. 메일 관리와 게임개발실은 강사 전용입니다.
            <Link href="/login" className="mt-2 font-bold text-[#126852]">로그인하기 <ArrowRight size={16} /></Link>
          </div>
        </OfficePopover>
      )}
      {role === "student" && (
        <OfficePopover id="lounge-admin" title="관리자 전용 공간입니다">
          <Link className="col-span-2 font-bold text-[#126852]" href="/classroom">강의실로 이동 <ArrowRight size={16} /></Link>
        </OfficePopover>
      )}
    </>
  );
}
