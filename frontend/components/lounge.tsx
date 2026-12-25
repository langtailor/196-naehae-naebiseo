import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GraduationCap, LockKeyhole, PanelsTopLeft, Sparkles, Terminal } from "lucide-react";
import { projects } from "@/lib/projects";
import type { Session } from "@/lib/store";
import { OfficePopover, toolMenus } from "./office-popover";
import hero from "@/public/logo/langkeep_education_hero.png";

export function ProjectMenu() {
  return (
    <OfficePopover id="lounge-projects" title="실습 프로젝트">
      <ProjectLinks />
    </OfficePopover>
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
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button type="button" popoverTarget="lounge-projects" className={control + " lg:hidden"}>
            <PanelsTopLeft size={15} /> 실습 프로젝트
          </button>
          {Object.values(toolMenus).map(({ id, name }) => (
            <button key={id} type="button" popoverTarget={id} className={control}>
              {id === toolMenus.ai.id ? <Sparkles size={15} /> : <Terminal size={15} />} {name}
            </button>
          ))}
          {role ? (
            <Link className={control + " bg-primary text-primary-foreground hover:bg-primary/90"} href="/classroom">
              <GraduationCap size={16} /> 강의실 입장
            </Link>
          ) : (
            <button className={control + " bg-primary text-primary-foreground hover:bg-primary/90"} type="button" popoverTarget="lounge-login">
              <LockKeyhole size={14} /> 강의실 입장
            </button>
          )}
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
