"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Send } from "lucide-react";
import { useState } from "react";
import { projects } from "@/lib/projects";
import { langFolder } from "@/lib/langfolder";
import { langUtilities } from "@/lib/lang-utilities";
import type { Session } from "@/lib/store";
import { OfficePopover, toolMenus } from "./office-popover";
import { brainSeat } from "./family-office";

type Action = { name: string; keywords?: string[] } & ({ href: string } | { menu: string });

const shortcuts: Action[] = [
  { name: "전체 프로젝트 보기", keywords: ["실습", "프로젝트"], menu: "lounge-projects" },
  { name: "랭 유틸리티", keywords: ["랭패밀리", "유틸리티"], menu: "lang-utilities" },
  { name: "개발 지식 검색", keywords: ["개발", "영상", "코드"], menu: "development-search" },
  { name: "파일관리", keywords: ["파일", "자료", "업로드"], href: langFolder.uploadHref },
  ...Object.values(toolMenus).map(({ name, id }) => ({ name, menu: id })),
];

const directory: Action[] = [
  ...projects.map(({ name, href, category, tags }) => ({ name, href, keywords: [category, ...tags] })),
  { name: brainSeat.name, href: brainSeat.href, keywords: [brainSeat.role] },
  ...langUtilities.map(([name, href]) => ({ name, href })),
  ...Object.values(toolMenus).flatMap(({ groups }) =>
    groups.flatMap(([, links]) => links.map(([name, href]) => ({ name, href })))),
  { name: "SNS", menu: "office-social", keywords: ["사진작가"] },
];

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, "");
}

function findActions(request: string, role: Session["role"] | null) {
  const query = normalize(request);
  const restricted = role ? "lounge-admin" : "lounge-login";
  const actions: Action[] = [
    { name: "메일 관리", keywords: ["메일", "통신실"], ...(role === "admin" ? { href: "/admin/mail" } : { menu: restricted }) },
    { name: "게임개발실", keywords: ["게임"], ...(role === "admin" ? { href: "/admin/game-dev" } : { menu: restricted }) },
    { name: "강의실 입장", keywords: ["강의실", "수업"], ...(role ? { href: "/classroom" } : { menu: "lounge-login" }) },
    ...directory, ...shortcuts,
  ];
  return actions.filter(({ name, keywords }) =>
    [name, ...(keywords ?? [])].some(word => query.includes(normalize(word)) || normalize(word).includes(query)));
}

function AssistantSprite() {
  return (
    <svg aria-hidden viewBox="0 0 48 44" shapeRendering="crispEdges" className="w-[6.8cqw]">
      <ellipse cx="24" cy="36" rx="23" ry="7" fill="#126f68" stroke="#fff2b6" />
      <ellipse cx="24" cy="36" rx="19" ry="5" fill="#17504e" stroke="#75fce1" />
      <ellipse cx="24" cy="36" rx="11" ry="3" fill="#112d39" />
      <g stroke="#233046" strokeWidth="1.5" fill="#b2c5d3">
        <path d="M17 27h6v10h-9v-3h3zm8 0h6v7h3v3h-9z" />
        <path d="M17 17h14v10l-3 3h-8l-3-3z" />
        <path d="M17 19h-4v3h-2v8h5v-6h2zm14 0h4v3h2v8h-5v-6h-2z" />
        <path d="M18 2h12v2h4v4h2v8h-3v3H15v-3h-3V8h2V4h4z" />
      </g>
      <path fill="#f7ffff" d="M18 4h12v2H18v2h-3V6h3zm1 16h10v4H19zm-6 3h3v4h-3zm19 0h3v4h-3zM16 35h6v1h-6zm10 0h6v1h-6z" />
      <rect x="15" y="8" width="18" height="9" rx="4" fill="#10283d" />
      <path fill="#66ffec" d="M19 10h2v5h-2zm8 0h2v5h-2zm-15 1h2v4h-2zm22 0h2v4h-2z" />
      <path fill="#00867f" d="M21 22h6v3h-2v2h-2v-2h-2z" />
    </svg>
  );
}

export function LoungeAssistant({ role }: { role: Session["role"] | null }) {
  const [request, setRequest] = useState("");
  const results = request ? findActions(request, role) : shortcuts;
  return (
    <>
      <button type="button" popoverTarget="lounge-assistant" aria-haspopup="dialog" aria-label="내비서"
        className="group absolute left-1/2 top-[50%] flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center rounded-lg focus-visible:outline-2 focus-visible:outline-teal-700">
        <span className="absolute bottom-full mb-1.5 whitespace-nowrap rounded-xl border border-[#b79b73] bg-[#fffaf0] px-2.5 py-1 text-[clamp(10px,1cqw,13px)] font-bold text-[#16584e] shadow-sm after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-5 after:border-transparent after:border-t-[#fffaf0]">
          무엇을 도와드릴까요?
        </span>
        <AssistantSprite />
        <span className="absolute top-full mt-0.5 flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-2 py-0.5 text-[clamp(10px,1cqw,13px)] font-bold text-[#16584e] shadow-md group-hover:bg-[#d9f5e9]">
          <span className="size-1.5 rounded-full bg-emerald-400" />내비서
        </span>
      </button>
      <OfficePopover id="lounge-assistant" title="내비서">
        <div className="col-span-2 space-y-3 border-t border-dashed border-[#d5c5a4] pt-3">
          {request && <p className="ml-auto w-fit max-w-[90%] break-words rounded-xl rounded-br-none bg-[#126852] px-3 py-2 text-white">{request}</p>}
          <p role="status" className="leading-relaxed">
            {!request ? "어디로 안내할까요? 프로젝트나 도구 이름을 입력해 주세요."
              : !results.length ? "관련 메뉴를 찾지 못했어요. 아래 바로가기를 이용해 보세요."
              : request.includes("메일") ? role === "admin" ? "메일 관리에서 직접 확인해 주세요." : "메일 관리는 강사 전용입니다."
              : "관련 바로가기를 찾았어요. 원하는 항목을 선택해 주세요."}
          </p>
          <div className="grid max-h-[32dvh] grid-cols-2 gap-2 overflow-auto">
            {(results.length ? results : shortcuts).map(action => {
              const style = "flex min-h-10 cursor-pointer items-center justify-between rounded-lg border border-[#ddceb0] bg-white/60 px-2 text-left text-xs font-semibold hover:bg-[#d9f5e9]";
              if ("menu" in action) return (
                <button key={action.name} type="button" className={style} aria-haspopup="dialog"
                  onClick={event => {
                    event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
                    document.getElementById(action.menu)?.showPopover();
                  }}>
                  {action.name}<ArrowRight size={14} />
                </button>
              );
              return action.href.startsWith("/") ? (
                <Link key={action.name} href={action.href} className={style}>{action.name}<ArrowRight size={14} /></Link>
              ) : (
                <a key={action.name} href={action.href} className={style} target="_blank" rel="noopener noreferrer">
                  {action.name}<ArrowUpRight size={14} />
                </a>
              );
            })}
          </div>
          <form className="flex gap-2" onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            const text = String(new FormData(form).get("request")).trim();
            if (text) setRequest(text);
            form.reset();
          }}>
            <input name="request" required maxLength={120} autoComplete="off" aria-label="내비서에게 요청"
              className="min-w-0 flex-1 rounded-lg border border-[#ddceb0] bg-white px-3 text-base sm:text-sm"
              placeholder="타이타닉 실습 열어 줘" />
            <button type="submit" aria-label="요청 보내기" className="cursor-pointer rounded-lg bg-[#126852] p-3 text-white"><Send size={16} /></button>
          </form>
          {request && <button type="button" className="cursor-pointer text-xs underline" onClick={() => setRequest("")}>처음으로</button>}
        </div>
      </OfficePopover>
    </>
  );
}
