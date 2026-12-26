import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LockKeyhole, LockKeyholeOpen } from "lucide-react";
import { jobs, brandLink, studentProjectAction, type Job, type JobTitle } from "@/lib/lounge-roles";
import type { Session } from "@/lib/store";
import { OfficePopover, ToolGroups } from "./office-popover";
import styles from "./office-life.module.css";

type Role = Session["role"] | null;
const JobContext = createContext<{ select: (title: JobTitle) => void; role: Role } | null>(null);

function locked(action: Job["action"], role: Role) {
  return action && "access" in action && role !== (action.access === "student" ? "student" : "admin");
}

export function JobMarker({ title, children, className, style, placement = "below" }: {
  title: JobTitle;
  children?: ReactNode;
  className: string;
  style?: CSSProperties;
  placement?: "above" | "below" | "right" | "side" | "inline";
}) {
  const context = useContext(JobContext);
  if (!context) return null;
  const job: Job = jobs[title];
  const AccessIcon = locked(job.action, context.role) ? LockKeyhole : LockKeyholeOpen;
  const position = {
    above: "absolute bottom-full", below: "absolute top-full",
    right: "absolute bottom-full left-3/4", side: "absolute left-full ml-1 translate-y-[0.8cqw]",
    inline: "w-[8em] translate-x-[1cqw] text-balance leading-tight",
  }[placement];
  const marker = {
    "aria-label": title,
    style,
    className: `${className} flex cursor-pointer items-center justify-center rounded focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-emerald-600 hover:z-10`,
  };
  const content = (
    <>
      {children}
      <span className={`${position} ${placement === "inline" ? "" : "whitespace-nowrap"} flex items-center justify-center gap-1 rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,12px)] font-semibold text-[#28352d] shadow-md hover:bg-[#d9f5e9]`}>
        {placement !== "inline" && <span className="size-1.5 rounded-full bg-emerald-400" />}
        <span>
          {title}
          {job.action && "access" in job.action && <AccessIcon size={11} className="ml-1 inline-block align-middle" />}
          <ArrowUpRight aria-hidden="true" className="ml-0.5 inline-block size-[1.1em] align-middle" />
        </span>
      </span>
    </>
  );
  if (title === "Instructor") {
    return !locked(job.action, context.role)
      ? <Link {...marker} href="/classroom">{content}</Link>
      : <button {...marker} type="button" aria-haspopup="dialog" popoverTarget={context.role ? "lounge-admin" : "lounge-login"}>{content}</button>;
  }
  return (
    <button {...marker} type="button" aria-haspopup="dialog" popoverTarget="lounge-job"
      onClick={() => context.select(title)}>
      {content}
    </button>
  );
}

export function JobUtilities({ family }: { family: Job["family"] }) {
  if (!family.length) return null;
  return (
    <section className="col-span-2">
      <h3><i aria-hidden />랭 유틸리티</h3>
      {family.map(([name, description]) => {
        const { href, icon } = brandLink(name);
        return (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="rounded">
            <Image src={icon} width={20} height={20} unoptimized alt="" />
            <span className="flex flex-wrap items-center gap-x-2">
              <strong>{name}</strong><span className="text-xs text-[#695744]">{description}</span>
            </span>
            <ArrowUpRight size={14} className="ml-auto shrink-0" />
          </a>
        );
      })}
    </section>
  );
}

export function JobAction({ action, role }: { action: NonNullable<Job["action"]>; role: Role }) {
  const blocked = locked(action, role);
  const style = "col-span-2 flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#3a3d40] px-3 font-semibold text-white";
  if ("menu" in action || blocked) {
    const target = "menu" in action ? action.menu : !role ? "lounge-login" : role === "admin" ? "lounge-student" : "lounge-admin";
    return (
      <button type="button" className={style} aria-haspopup="dialog" onClick={event => {
        event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
        document.getElementById(target)?.showPopover();
      }}>
        {blocked && <LockKeyhole size={15} />}
        {action.label}{blocked && (!role ? " · 로그인 필요" : role === "admin" ? " · 수강생 전용" : " · 강사 전용")}
        <ArrowRight size={15} />
      </button>
    );
  }
  const href = "href" in action ? action.href : action.access === "mail" ? "/admin/mail" : "/classroom";
  return <Link className={style} href={href}>{action.label}<ArrowRight size={15} /></Link>;
}

export function LoungeJobs({ role, children }: { role: Role; children: ReactNode }) {
  const [title, select] = useState<JobTitle>("Developer");
  const job: Job = jobs[title];
  const link = job.descriptionLink;
  const [before, after] = link ? job.description.split(link.text) : [job.description];
  return (
    <JobContext.Provider value={{ role, select }}>
      {children}
      <OfficePopover id="lounge-job" title={title} className={styles.job}>
        <div className="col-span-2 px-1">
          <p className="-mt-3 font-semibold text-[#126852]">{job.ko}</p>
          <p className="mt-2 break-keep leading-relaxed">{before}{link && <Link href={link.href}>{link.text}</Link>}{after}</p>
        </div>
        <JobUtilities family={job.family} />
        <ToolGroups groups={job.groups} />
        {title === "Students" && <JobAction action={studentProjectAction} role={role} />}
        {job.action && <JobAction action={job.action} role={role} />}
      </OfficePopover>
    </JobContext.Provider>
  );
}
