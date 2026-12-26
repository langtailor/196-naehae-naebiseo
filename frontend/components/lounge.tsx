import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Session } from "@/lib/store";
import { loungeUtilities, projectAction } from "@/lib/lounge-roles";
import { JobAction, JobUtilities } from "./lounge-job";
import styles from "./office-life.module.css";
import { OfficePopover } from "./office-popover";
import hero from "@/public/logo/langkeep_education_hero.png";

export function LoungeHeader({ role }: { role: Session["role"] | null }) {
  return (
    <>
      <h1 id="agent-office-title" className="mb-2 text-lg font-bold tracking-tight sm:px-3 sm:text-xl">
        <span className="mr-2 text-primary" aria-hidden>✦</span>에이전트 라운지
      </h1>
      <Link href="/about" className="group relative z-10 mx-auto flex w-full max-w-72 flex-col items-center gap-1 rounded-lg text-sm font-semibold lg:absolute lg:top-13 lg:left-3 lg:mx-0 lg:w-[28vw] lg:max-w-96">
        <span className="relative block aspect-[2.8] w-full overflow-hidden">
          <Image src={hero} alt="" sizes="(min-width: 1372px) 576px, (min-width: 1024px) 42vw, 432px"
            className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none" />
        </span>
        <span className="flex items-center gap-1 group-hover:underline">내비서 소개 <ArrowRight size={14} /></span>
      </Link>
      {!role && (
        <OfficePopover id="lounge-login" title="로그인이 필요합니다" className={styles.job}>
          <div className="col-span-2 border-t border-dashed border-[#d5c5a4] pt-3">
            수강생은 Students에서, 강사는 Instructor에서 강의실에 입장할 수 있어요. 메일 관리와 게임개발실은 강사 전용입니다.
          </div>
          <JobUtilities family={loungeUtilities} />
          <JobAction action={projectAction} role={role} />
          <JobAction action={{ href: "/login", label: "로그인하기" }} role={role} />
        </OfficePopover>
      )}
      {role === "student" && (
        <OfficePopover id="lounge-admin" title="관리자 전용 공간입니다">
          <p className="col-span-2">수강생은 Students에서 강의실에 입장해 주세요.</p>
        </OfficePopover>
      )}
      {role === "admin" && (
        <OfficePopover id="lounge-student" title="수강생 전용 입구입니다">
          <p className="col-span-2">강사는 Instructor에서 강의실에 입장해 주세요.</p>
        </OfficePopover>
      )}
    </>
  );
}
