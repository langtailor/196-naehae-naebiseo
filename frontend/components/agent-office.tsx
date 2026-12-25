"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LockKeyhole, Mail, Upload, X } from "lucide-react";
import adminOffice from "@/assets/agent-office.webp";
import android from "@/assets/lab-android.webp";
import familyOffice from "@/assets/family-office.webp";
import { LangUtilities, SocialShortcuts } from "./office-popover";
import { officeOutline, OfficeWallCap, ToolLoft } from "./tool-loft";
import { OfficeParking } from "./office-parking";
import { GardenDeck, GardenDetails } from "./office-garden";
import { useAppStore } from "@/lib/store";
import { LoungeHeader, ProjectMenu } from "./lounge";
import { OfficeViewport } from "./office-viewport";
import { DeveloperStudy, BrainWorkstation } from "./office-workstations";
import { KnowledgeSearch } from "./knowledge-search";
import { OfficeMotion } from "./office-life";
import { OfficeTools } from "./office-tools";
import { DeveloperAvatar, OfficeAvatar } from "./office-avatar";
import { brainSeat, cookSeat, cutSeat, developerDesk, familySeats, folderSeat, keepSeat, secretarySeat } from "./family-office";

// Coordinates mark the character's feet in the original office illustration.
const adminAgents = [
  { name: "랭테일러", room: "개발자 서재", ...developerDesk },
  { ...secretarySeat, x: 593, y: 341, label: "내비서 · 전체 프로젝트 보기" },
  { name: "사진작가", room: "SNS 바로가기", x: 665, y: 952, hair: "#382836", shirt: "#517a55", style: "cap", accessory: "camera" },
  keepSeat,
  { name: "거래 중개자", room: "중고거래 게시판", x: 1090, y: 375, hair: "#503936", shirt: "#347369", style: "short", accessory: "tie" },
  { name: "심사위원", room: "포트 배틀", x: 663, y: 451, hair: "#87869a", shirt: "#594979", style: "short", accessory: "glasses" },
  { name: "아나운서", room: "포트컵", x: 1015, y: 482, hair: "#4c3039", shirt: "#d54f6c", style: "bob", accessory: "headset" },
  cookSeat,
  { name: "필름 사진작가", room: "암실", x: 681, y: 554, hair: "#784637", shirt: "#cc6640", style: "bob", accessory: "camera" },
  { name: "메일관리자", room: "메일 관리", x: 420, y: 390, hair: "#413344", shirt: "#2862ba", style: "cap", accessory: "mail" },
  cutSeat,
  brainSeat,
  folderSeat,
] as const;

type OfficeSeat = (typeof familySeats)[number] | Extract<(typeof adminAgents)[number], { role: string }>;

export function AgentOffice({ demo = false, lounge = false }: { demo?: boolean; lounge?: boolean }) {
  const role = useAppStore(state => state.role);
  const office = demo ? familyOffice : adminOffice;
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<OfficeSeat>(familySeats[0]);
  function openSeat(seat: OfficeSeat) {
    if ("workstation" in seat) {
      document.getElementById("development-search")?.showPopover();
      return;
    }
    setSelected(seat);
    dialog.current?.showModal();
  }

  const agents = demo ? familySeats : adminAgents;
  const mailHref = "/admin/mail";
  const gameDevHref = "/admin/game-dev";
  return (
    <section aria-labelledby="agent-office-title" className="relative">
      {lounge ? <LoungeHeader role={role} /> : demo ? (
        <h1 id="agent-office-title" className="sr-only">랭패밀리 사무실</h1>
      ) : (
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h1 id="agent-office-title" className="mr-auto text-base font-bold sm:text-xl">
            <span className="mr-2 text-primary" aria-hidden>✦</span>에이전트 사무실
          </h1>
          <Link href={mailHref} className="flex items-center gap-1 text-sm font-semibold hover:underline min-[900px]:hidden">
            <Mail size={15} /> 메일 관리
          </Link>
        </div>
      )}
      <OfficeViewport demo={demo}>
        {/* 원본 도면 좌표를 유지하고 복층 위 76px, 우측 201px, 정원 아래 219px을 확보한다. */}
        <div className={`${demo ? "min-w-[840px]" : "mx-auto min-w-[942px] lg:max-w-[calc((100svh-12rem)*1872/1236)] before:block before:pt-[calc(100%*76/1872)] after:block after:pt-[calc(100%*219/1872)]"}`}>
          <div className={`relative isolate [container-type:inline-size] ${demo ? "" : "w-[calc(100%*1671/1872)]"}`}>
          {!demo && <GardenDeck />}
          <div className="drop-shadow-[0_12px_7px_rgba(49,70,50,0.20)]">
            <Image src={office} style={demo ? undefined : { clipPath: officeOutline }}
              alt={demo ? "중앙 원목 바닥에 테일러버드 문장과 ‘LangBrain?’ 로고가 새겨진 랭패밀리 사무실" : "중앙에 LangBrain? 로고가 새겨진 도트 사무실"}
              priority unoptimized className="block h-auto w-full" />
          </div>
          <Image src={android} alt="AI 연구실의 안드로이드 로봇" unoptimized
              className="pointer-events-none absolute bottom-[41%] left-[8%] h-auto w-[6%] drop-shadow-md" />
          <svg aria-hidden="true" viewBox={`0 0 ${office.width} ${office.height}`} className="pointer-events-none absolute inset-0 size-full">
              {!demo && (
                <>
                  {/* 랭패밀리 도면에서 관리자 사무실과 공유하는 바닥과 방만 가져온다. */}
                  <filter id="office-floor-blend"><feGaussianBlur stdDeviation="5" /></filter>
                  <mask id="office-overlays">
                    <path fill="white" filter="url(#office-floor-blend)" d="M730 353H940L971 394 1050 436V511L890 606H780L620 511V436L700 394Z" />

                    <path fill="white" d="M310 242L611 115V240L629 250V365L516 439 465 413 418 429 418 384 310 337Z" />
                    <path fill="white" d="M1350 344V248L1640 395V510L1470 603 1274 529 1215 517V494L1258 472V390Z" />
                    <path fill="white" d="M204 586L405 506 448 516 520 540 627 610V672L475 773 204 632Z" />
                    <path fill="white" d="M1027 601L1170 511 1215 494 1274 522 1470 598V624L1451 637 1204 774 1032 676Z" />
                    <path fill="white" d="M646 638H1020L1110 798V820L908 926H765L548 815V798Z" />
                  </mask>
                  <image style={{ clipPath: officeOutline }} href={familyOffice.src} width={familyOffice.width} height={familyOffice.height} mask="url(#office-overlays)" />
                  <OfficeWallCap />
                </>
              )}
              <DeveloperStudy />
              <BrainWorkstation />
              {/* Neural network display on the angled whiteboard. */}
              <g transform="translate(284 406) skewY(-26)" pointerEvents="none">
                <rect width="76" height="54" rx="2" fill="#102f46" />
                <path d="M10 14 38 9 66 27 38 45 10 14M10 40 38 9M10 40 38 45M10 14 38 27 10 40M38 27H66"
                  stroke="#55bbdf" strokeWidth="2" fill="none" />
                {[[10,14],[10,40],[38,9],[38,27],[38,45],[66,27]].map(([x,y]) => (
                  <circle key={y + "-" + x} cx={x} cy={y} r="4" fill="#81fff1" />
                ))}
              </g>
              {/* LangBrain? — pixel lettering aligned with the floor crest. */}
              <g transform="translate(740 507) scale(3.4 3.1)" fill="#99560e" fillRule="evenodd" pointerEvents="none">
                <path d="M0 0h1.3v5.8H5V7H0Z" />
                <path transform="translate(6)" d="M1 2h3v1h1v4H1V6H0V4h1V3.9h2.8V3H1Zm.2 3v1h2.6V5Z" />
                <path transform="translate(12)" d="M0 2h4v1h1v4H3.8V3.2H1.2V7H0Z" />
                <path transform="translate(18)" d="M1 2h4v6H4v1H0V8h3.8V7H1V6H0V3h1Zm.2 1.2v2.6h2.6V3.2Z" />
                <path transform="translate(24)" d="M0 0h4v1h1v2H4v1h1v2H4v1H0Zm1.3 1.2V3h2.4V1.2Zm0 3v1.6h2.4V4.2Z" />
                <path transform="translate(30)" d="M0 2h1.2v1H2V2h2v1.2H2V4h-.8v3H0Z" />
                <path transform="translate(35)" d="M1 2h3v1h1v4H1V6H0V4h1V3.9h2.8V3H1Zm.2 3v1h2.6V5Z" />
                <path transform="translate(41)" d="M1 0h1.3v1.3H1ZM0 2h2.3v4H3v1H0V6h1V3H0Z" />
                <path transform="translate(45)" d="M0 2h4v1h1v4H3.8V3.2H1.2V7H0Z" />
                <path transform="translate(51)" fill="#09665e" d="M1 0h4v1h1v2H5v1H3.6v1H2V3h1.4V2h1V1.3H1.5V2H0V1h1Zm1 6h1.6v1.5H2Z" />
              </g>
          </svg>
          {!demo && <LangUtilities />}
          {demo && (
            <svg aria-hidden="true" viewBox={`0 0 ${office.width} ${office.height}`} className="absolute inset-0 size-full">
              {familySeats.map(seat => (
                <path key={seat.name} d={seat.path}
                  className="cursor-pointer fill-transparent transition-colors hover:fill-white/15"
                  onClick={() => openSeat(seat)} />
              ))}
            </svg>
          )}
          {!demo && <OfficeParking />}
          {!demo && <GardenDetails />}
          {!demo && <ToolLoft />}
          <ul>
            {agents.map(agent => {
              const label = "label" in agent ? agent.label
                : "workstation" in agent ? "랭테일러 · 개발 지식 검색" : "role" in agent ? `${agent.name} · ${agent.name === "내비서" ? agent.room : agent.role}` : agent.name;
              const classroom = !demo && agent.name === keepSeat.name;
              const shortcut = "workstation" in agent ? "development-search"
                : demo ? null
                : agent.name === secretarySeat.name ? "lounge-projects"
                : agent.name === "사진작가" ? "office-social" : null;
              const href = classroom ? "/classroom"
                : agent.name === "메일관리자" ? mailHref
                : !demo && agent.name === cookSeat.name ? gameDevHref
                : null;
              const privateTask = href === mailHref || href === gameDevHref;
              const blocked = lounge && (classroom ? !role : privateTask && role !== "admin");
              const content = (
                <>
                  {"workstation" in agent && <DeveloperAvatar />}
                  {"hair" in agent && <OfficeAvatar {...agent} flip={agent.x > office.width / 2} />}
                  <span className={`absolute top-full flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,13px)] font-semibold text-[#28352d] shadow-md ${demo ? "" : "lg:text-xs"}`}>
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {shortcut === "lounge-projects" ? (
                      <><span className="text-[#126852]">{label}</span><ArrowRight size={13} className="text-[#126852]" /></>
                    ) : label}
                    {blocked ? <LockKeyhole size={11} /> : href && !classroom && <ArrowUpRight size={13} />}
                  </span>
                  {!("workstation" in agent) && !classroom && !shortcut && (
                    <span className="absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-[#fffaf0] text-[#28352d] shadow-md px-2 py-1 text-xs group-hover:block group-focus-within:block">{href === gameDevHref ? "게임개발실" : "brand" in agent ? agent.brand : agent.room}</span>
                  )}
                </>
              );
              const marker = "workstation" in agent
                ? "flex h-[10cqw] w-[11cqw] justify-center"
                : "flex h-[5cqw] w-[6cqw] items-end justify-center";
              return (
                <li key={agent.name}
                  className="group absolute -translate-x-1/2 -translate-y-full hover:z-10 focus-within:z-10"
                  style={{ left: agent.x / office.width * 100 + "%", top: agent.y / office.height * 100 + "%" }}>
                  {blocked ? (
                    <button type="button" aria-label={label} aria-haspopup="dialog"
                      popoverTarget={role ? "lounge-admin" : "lounge-login"}
                      className={marker + " cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-emerald-800"}>
                      {content}
                    </button>
                  ) : href ? (
                    <Link href={href} aria-label={classroom ? label + " · 강의실 이동" : agent.name}
                      className={`${marker} rounded-lg transition-transform motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-emerald-800`}>
                      {content}
                    </Link>
                  ) : shortcut ? (
                    <button type="button" aria-label={label} aria-haspopup="dialog" popoverTarget={shortcut}
                      className={`${marker} cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-emerald-800`}>
                      {content}
                    </button>
                  ) : "role" in agent ? (
                    <button type="button" aria-label={label} aria-haspopup="dialog"
                      className={`${marker} cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-emerald-800`}
                      onClick={() => openSeat(agent)}>
                      {content}
                    </button>
                  ) : <div className={marker}>{content}</div>}
                </li>
              );
            })}
          </ul>
          {!demo && <SocialShortcuts />}
          {!demo && <ProjectMenu />}
          <KnowledgeSearch />
          <OfficeMotion demo={demo} />
          </div>
        </div>
      </OfficeViewport>
      {demo && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {familySeats.map(seat => (
            <button type="button" key={seat.name} aria-haspopup="dialog" onClick={() => openSeat(seat)}
              className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium hover:bg-muted">
              <Image src={seat.icon} width={22} height={22} alt="" unoptimized className="size-[22px] rounded bg-white object-contain" />
              {seat.room}
            </button>
          ))}
          <OfficeTools />
        </div>
      )}
      <dialog ref={dialog} aria-labelledby="zone-title"
        className="m-auto w-[min(24rem,90vw)] rounded-2xl bg-background p-5 text-foreground shadow-xl backdrop:bg-black/40">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 id="zone-title" className="flex items-center gap-2 text-lg font-bold">
            <span className="size-3 rounded-full" style={{ backgroundColor: selected.color }} />
            {"tagline" in selected ? selected.brand : selected.room}
          </h2>
          <button type="button" aria-label="닫기" className="cursor-pointer rounded-lg p-2 hover:bg-muted" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <div className="my-4 flex items-center gap-3">
          <Image src={selected.icon} alt="" width={44} height={44} unoptimized className="size-11 rounded-lg bg-white object-contain" />
          {"tagline" in selected ? (
            <strong>{selected.tagline}</strong>
          ) : (
            <div>
              <strong>{selected.name} · {selected.role}</strong>
              {"brand" in selected && <p className="text-xs text-muted-foreground">{selected.brand}</p>}
            </div>
          )}
        </div>
        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{selected.intro}</p>
        {"uploadHref" in selected && (
          <Link href={selected.uploadHref} className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            <Upload size={16} /> {selected.uploadLabel}
          </Link>
        )}
        {selected.href.startsWith("/") ? (
          <Link href={selected.href} className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            <Mail size={16} /> {demo ? "데모 메일 관리" : "메일 관리"}
          </Link>
        ) : (
          <a href={selected.href} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            {selected.name} 바로가기 <ArrowUpRight size={16} />
          </a>
        )}
      </dialog>
    </section>
  );
}
