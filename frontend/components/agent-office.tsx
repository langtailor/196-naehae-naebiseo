"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LockKeyhole, Mail, Upload, X } from "lucide-react";
import adminOffice from "@/assets/agent-office.webp";
import android from "@/assets/lab-android.webp";
import familyOffice from "@/assets/family-office.webp";
import { JobMarker, LoungeJobs } from "./lounge-job";
import { ClassroomScene } from "./classroom-scene";
import { socialLinks } from "@/lib/social-links";
import { dbaMenu } from "@/lib/dba-tools";
import { SocialShortcuts, ToolPopover } from "./office-popover";
import { officeOutline, OfficeWallCap, ToolLoft } from "./tool-loft";
import { OfficeParking } from "./office-parking";
import { GardenDeck, GardenDetails } from "./office-garden";
import { useAppStore } from "@/lib/store";
import { LoungeHeader } from "./lounge";
import { OfficeViewport } from "./office-viewport";
import { DeveloperStudy, BrainWorkstation } from "./office-workstations";
import { KnowledgeSearch } from "./knowledge-search";
import { OfficeMotion } from "./office-life";
import { OfficeTools } from "./office-tools";
import { DeveloperAvatar, OfficeAvatar } from "./office-avatar";
import { brainSeat, cookSeat, cutSeat, developerDesk, familySeats, folderSeat, keepSeat } from "./family-office";

// Coordinates mark the character's feet in the original office illustration.
const adminAgents = [
  { job: "Developer", name: "랭테일러", room: "개발자 서재", ...developerDesk },
  { job: "Instructor", name: "강의실 입장", room: "강의실", x: 134, y: 538, hair: keepSeat.hair, shirt: keepSeat.shirt, style: keepSeat.style, accessory: keepSeat.accessory },
  { job: "Record Manager", name: "랭킵 · 마크다운 노트", externalHref: keepSeat.href, x: 1090, y: 351, hair: "#503936", shirt: "#29875f", style: "short", accessory: "notebook" },
  { job: "DBA", name: dbaMenu.name, room: "데이터베이스 관리", x: 1196, y: 338, hair: "#302d45", shirt: "#4360ac", style: "bun", accessory: "glasses" },
  { job: "QA", name: "심사위원", room: "포트 배틀", x: 663, y: 451, hair: "#87869a", shirt: "#594979", style: "short", accessory: "glasses" },
  { job: "Announcer", name: "아나운서", room: "포트컵", x: 1015, y: 482, hair: "#4c3039", shirt: "#d54f6c", style: "bob", accessory: "headset" },
  { ...cookSeat, job: "Component Engineer", externalHref: cookSeat.href },
  {
    job: "Architect", name: "필름 사진작가", room: "암실", x: 681, y: 554,
    hair: "#784637", shirt: "#cc6640", style: "bob", accessory: "camera",
    loungeAvatar: { hair: "#b5bdc9", style: "senior", shirt: "#246481", accessory: "blueprint" },
  },
  { job: "Messenger", name: "메일관리자", x: 516, y: 365, hair: "#413344", shirt: "#2862ba", style: "cap", accessory: "mail" },
  { ...cutSeat, job: "Video Creator" },
  { ...brainSeat, job: "AI Engineer" },
  { ...folderSeat, job: "Data Engineer" },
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
  const map = (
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
              alt={demo ? "랭패밀리 사무실" : "중앙에 로봇이 있는 도트 사무실"}
              priority unoptimized className="block h-auto w-full" />
          </div>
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
              {lounge && (
                <g>
                  {/* 책장의 지구본을 가리고 그 자리에 Activity 트로피를 놓는다. */}
                  <linearGradient id="shelf-back" x2="0" y2="1"><stop stopColor="#552216" /><stop offset="1" stopColor="#6a2e1b" /></linearGradient>
                  <linearGradient id="shelf-top" x2="0" y2="1"><stop stopColor="#84391f" /><stop offset="1" stopColor="#c55c29" /></linearGradient>
                  <path fill="url(#shelf-back)" d="M912 94H946V136H905V105H908Z" />
                  <path fill="url(#shelf-top)" d="M905 136H947V146H905Z" />
                </g>
              )}
              <DeveloperStudy />
              <BrainWorkstation />
              {!demo && <ClassroomScene />}
              <g transform={demo ? "translate(284 406) skewY(-26)" : "translate(116 372) skewY(-24) scale(2.08 1.86)"}>
                <rect width="76" height="54" rx="2" fill="#102f46" />
                <path d="M10 14 38 9 66 27 38 45 10 14M10 40 38 9M10 40 38 45M10 14 38 27 10 40M38 27H66"
                  stroke="#55bbdf" strokeWidth="2" fill="none" />
                {[[10,14],[10,40],[38,9],[38,27],[38,45],[66,27]].map(([x,y]) => (
                  <circle key={y + "-" + x} cx={x} cy={y} r="4" fill="#81fff1" />
                ))}
              </g>
              {!demo && (
                <svg x="756" y="424" width="160" height="80" viewBox="625 438 130 80" preserveAspectRatio="none" overflow="hidden">
                  <image href={familyOffice.src} width={familyOffice.width} height={familyOffice.height} />
                </svg>
              )}
          </svg>
          <Image src={android} alt={demo ? "AI 연구실의 안드로이드 로봇" : "라운지 중앙 로봇"} unoptimized
            className={`pointer-events-none absolute h-auto w-[6%] drop-shadow-md ${demo ? "bottom-[41%] left-[8%]" : "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"}`} />
          {demo && (
            <svg aria-hidden="true" viewBox={`0 0 ${office.width} ${office.height}`} className="absolute inset-0 size-full">
              {familySeats.map(seat => (
                <path key={seat.name} d={seat.path}
                  className="cursor-pointer fill-transparent transition-colors hover:fill-white/15"
                  onClick={() => openSeat(seat)} />
              ))}
            </svg>
          )}
          {!demo && <OfficeParking lounge={lounge} />}
          {!demo && <GardenDetails />}
          {!demo && <ToolLoft lounge={lounge} />}
          <ul>
            {agents.map(agent => {
              if (lounge && "job" in agent) {
                return (
                  <li key={agent.job} className="absolute -translate-x-1/2 -translate-y-full hover:z-10 focus-within:z-10"
                    style={{ left: agent.x / office.width * 100 + "%", top: agent.y / office.height * 100 + "%" }}>
                    <JobMarker title={agent.job} placement={agent.job === "DBA" ? "above" : "below"}
                      className={"workstation" in agent ? "h-[10cqw] w-[11cqw]" : "h-[5cqw] w-[6cqw]"}>
                      {"workstation" in agent ? <DeveloperAvatar /> : <OfficeAvatar {...agent} {...("loungeAvatar" in agent && agent.loungeAvatar)} flip={agent.x > office.width / 2} />}
                    </JobMarker>
                  </li>
                );
              }
              const classroom = agent.name === "강의실 입장";
              const label = agent.name === "메일관리자" ? "메일관리자 · 통신실"
                : "workstation" in agent ? "랭테일러 · 개발 지식 검색" : "role" in agent ? `${agent.name} · ${agent.name === "내비서" ? agent.room : agent.role}` : agent.name;
              const shortcut = "workstation" in agent ? "development-search"
                : demo ? null
                : agent.name === dbaMenu.name ? dbaMenu.id : null;
              const href = classroom ? "/classroom"
                : agent.name === "메일관리자" ? mailHref
                : null;
              const blocked = lounge && (classroom ? !role : href === mailHref && role !== "admin");
              const content = (
                <>
                  {"workstation" in agent && <DeveloperAvatar />}
                  {"hair" in agent && <OfficeAvatar {...agent} flip={agent.x > office.width / 2} />}
                  <span className={`absolute ${shortcut === dbaMenu.id ? "bottom-full" : "top-full"} flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,13px)] font-semibold text-[#28352d] shadow-md ${demo ? "" : "lg:text-xs"}`}>
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {label}
                    {blocked ? <LockKeyhole size={11} /> : ("externalHref" in agent || (href && !classroom)) && <ArrowUpRight size={13} />}
                  </span>
                  {"room" in agent && !("externalHref" in agent) && agent.name !== folderSeat.name && !classroom && !shortcut && (
                    <span className="absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-[#fffaf0] text-[#28352d] shadow-md px-2 py-1 text-xs group-hover:block group-focus-within:block">{"brand" in agent ? agent.brand : agent.room}</span>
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
                  {"externalHref" in agent ? (
                    <a href={agent.externalHref} target="_blank" rel="noopener noreferrer" aria-label={label + " (새 탭)"}
                      className={`${marker} rounded-lg transition-transform motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-emerald-800`}>
                      {content}
                    </a>
                  ) : blocked ? (
                    <button type="button" aria-label={label} aria-haspopup="dialog"
                      popoverTarget={role ? "lounge-admin" : "lounge-login"}
                      className={marker + " cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-emerald-800"}>
                      {content}
                    </button>
                  ) : href ? (
                    <Link href={href} aria-label={agent.name}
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
          {lounge && (
            <>
              <Link href="/activity" title="개발·교육 히스토리"
                className="absolute left-[55.36%] top-[9.8%] flex w-[3.3%] -translate-x-1/2 justify-center rounded hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-emerald-600">
                <Image src="/images/activity/award-trophy.webp" alt="" width={160} height={160} unoptimized className="h-auto w-full drop-shadow-md" />
                <span className="absolute top-full flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,12px)] font-semibold text-[#28352d] shadow-md hover:bg-[#d9f5e9]">
                  <span className="size-1.5 rounded-full bg-emerald-400" />Activity
                  <ArrowUpRight aria-hidden="true" className="size-[1.1em]" />
                </span>
              </Link>
              <a href="https://x.com/" target="_blank" rel="noopener noreferrer"
                aria-label="X 바로가기 (새 탭)" title="X (x.com)"
                className="absolute left-[26.7%] top-[26.6%] h-[9%] w-[5%] -translate-x-1/2 -translate-y-1/2 rounded focus-visible:outline-2 focus-visible:outline-emerald-600">
                <span className="absolute right-0 bottom-0 grid size-[clamp(20px,2.1cqw,28px)] translate-x-1/4 translate-y-1/4 place-items-center rounded-md border border-white bg-black shadow-md">
                  <Image src="/footer/x.svg" alt="" width={16} height={16} unoptimized className="size-2/3 brightness-0 invert" />
                </span>
              </a>
              {socialLinks.map(([name, href, icon]) => {
                if (name !== "YouTube" && name !== "Instagram") return null;
                const badge = name === "YouTube"
                  ? "left-[71.1%] top-[58%] bg-[#ff0000]"
                  : "left-[78.6%] top-[65.1%] bg-linear-to-tr from-[#ffb534] via-[#ed2267] to-[#7438ce]";
                return (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer"
                    aria-label={name + " 바로가기 (새 탭)"} title={name}
                    className={`absolute grid size-[clamp(20px,2.1cqw,28px)] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md border border-white shadow-md before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-emerald-600 ${badge}`}>
                    <Image src={`/footer/${icon}`} alt="" width={16} height={16} unoptimized className="size-3/4 brightness-0 invert" />
                  </a>
                );
              })}
              <JobMarker title="Photographer" className="absolute left-[39.8%] top-[101.17%] -translate-x-1/2 -translate-y-full">
                <OfficeAvatar hair="#382836" shirt="#517a55" style="cap" accessory="camera" flip={false} />
              </JobMarker>
              <JobMarker title="Lounge Guide" placement="above" className="absolute left-1/2 top-1/2 h-[9cqw] w-[6%] -translate-x-1/2 -translate-y-1/2" />
              <JobMarker title="Game Developer" className="absolute left-[52.6%] top-[59.5%] -translate-x-1/2 -translate-y-full">
                <OfficeAvatar hair="#362144" shirt="#764bc6" style="cap" accessory="gamepad" flip />
              </JobMarker>
              <JobMarker title="IoT Engineer" placement="side" className="absolute left-[38.3%] top-[67.6%] h-[3.4cqw] w-[4%] -translate-x-1/2 -translate-y-full" />
              <JobMarker title="Students" placement="above" className="absolute left-[18.5%] top-[59.6%] h-[8.4cqw] w-[10%] -translate-x-1/2 -translate-y-full" />
              <JobMarker title="Frontend Developer" placement="above" className="absolute left-[17.9%] top-[78.2%] h-[4.8cqw] w-[3.6%] -translate-x-1/2 -translate-y-full" />
              <JobMarker title="Publisher" className="absolute left-[21.3%] top-[82.2%] h-[5.4cqw] w-[3.2%] -translate-x-1/2 -translate-y-full" />
              <JobMarker title="Security Engineer" className="absolute left-[29.6%] top-[91.6%] -translate-x-1/2 -translate-y-full">
                <OfficeAvatar hair="#29273b" shirt="#244680" style="cap" accessory="shield" flip={false} />
              </JobMarker>
            </>
          )}
          {!demo && !lounge && (
            <>
              <ToolPopover menu={dbaMenu} />
              <div className="pointer-events-none absolute left-[39.8%] top-[101.17%] -translate-x-1/2 -translate-y-full">
                <OfficeAvatar hair="#382836" shirt="#517a55" style="cap" accessory="camera" flip={false} />
              </div>
              <button type="button" popoverTarget="office-social" aria-haspopup="dialog"
                className="absolute left-[70.5%] top-[57.3%] -translate-x-1/2 -translate-y-full cursor-pointer whitespace-nowrap rounded bg-[#fffaf0] px-2 py-1 text-[clamp(10px,1cqw,13px)] font-bold text-[#302a27] shadow-md hover:bg-[#d9f5e9] focus-visible:outline-2 focus-visible:outline-emerald-800">
                SNS 바로가기
              </button>
              <SocialShortcuts />
            </>
          )}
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
  return lounge ? <LoungeJobs role={role}>{map}</LoungeJobs> : map;
}
