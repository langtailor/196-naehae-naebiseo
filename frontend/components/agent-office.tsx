"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, X } from "lucide-react";
import office from "@/assets/agent-office.webp";
import { OfficeViewport } from "./office-viewport";
import { OfficeAvatar } from "./office-avatar";

// Hit areas follow the furniture and floor boundaries in illustration coordinates.
const zones = [
  { name: "기획실", color: "#09524b", path: "M610 106 L835 0 1060 106 1045 280 910 350 755 350 630 280 Z" },
  { name: "교육·전시실", color: "#aebb62", path: "M10 390 L610 106 630 280 647 365 430 535 200 610 10 530 Z" },
  { name: "업무·메일실", color: "#a7bfd1", path: "M1060 106 L1660 390 1660 530 1470 610 1240 535 1025 365 1045 280 Z" },
  { name: "제작실", color: "#314e73", path: "M200 610 L430 535 600 510 755 610 470 785 Z M1470 610 L1240 535 1070 510 920 610 1200 785 Z" },
  { name: "회의실", color: "#804279", path: "M647 365 L755 350 910 350 1025 365 1240 535 1070 510 920 610 755 610 600 510 430 535 Z" },
  { name: "안내 데스크", color: "#c88b47", path: "M470 785 L755 610 920 610 1200 785 915 940 755 940 Z" },
] as const;

type Zone = (typeof zones)[number];

// Coordinates mark the character's feet in the original office illustration.
const agents = [
  { name: "프로듀서", zone: "기획실", room: "공지사항", x: 831, y: 293, hair: "#403239", shirt: "#334768", style: "short", accessory: "tie" },
  { name: "바리스타", zone: "교육·전시실", room: "자유 게시판", x: 477, y: 383, hair: "#834a30", shirt: "#fff7e2", style: "bun", accessory: "apron" },
  { name: "취미 사진작가", zone: "교육·전시실", room: "출사 게시판", x: 611, y: 333, hair: "#382836", shirt: "#517a55", style: "cap", accessory: "camera" },
  { name: "정보 강사", zone: "교육·전시실", room: "정보 게시판", x: 393, y: 490, hair: "#423346", shirt: "#467b9f", style: "short", accessory: "glasses" },
  { name: "거래 중개자", zone: "업무·메일실", room: "중고거래 게시판", x: 1090, y: 375, hair: "#503936", shirt: "#347369", style: "short", accessory: "tie" },
  { name: "심사위원", zone: "회의실", room: "포트 배틀", x: 663, y: 451, hair: "#87869a", shirt: "#594979", style: "short", accessory: "glasses" },
  { name: "아나운서", zone: "회의실", room: "포트컵", x: 1015, y: 482, hair: "#4c3039", shirt: "#d54f6c", style: "bob", accessory: "headset" },
  { name: "게이머", zone: "제작실", room: "미니게임", x: 551, y: 683, hair: "#403754", shirt: "#6952bd", style: "short", accessory: "headset" },
  { name: "필름 사진작가", zone: "제작실", room: "암실", x: 681, y: 554, hair: "#784637", shirt: "#cc6640", style: "bob", accessory: "camera" },
  { name: "도슨트", zone: "교육·전시실", room: "사진 갤러리", x: 209, y: 536, hair: "#36243a", shirt: "#328d8d", style: "bun", accessory: "glasses" },
  { name: "메일관리자", zone: "업무·메일실", room: "메일 관리", x: 1322, y: 502, hair: "#413344", shirt: "#2862ba", style: "cap", accessory: "mail" },
  { name: "디자이너", zone: "제작실", room: "작업실", x: 1078, y: 647, hair: "#944a31", shirt: "#e38e22", style: "bun" },
  { name: "헤드헌터", zone: "안내 데스크", room: "포트 프로필", x: 837, y: 663, hair: "#2c2b3d", shirt: "#425276", style: "bob", accessory: "tie" },
  { name: "우체통", zone: "업무·메일실", room: "우편함", x: 1536, y: 506 },
] as const;

export function AgentOffice({ demo = false }: { demo?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Zone>(zones[0]);
  function openZone(name: Zone["name"]) {
    setSelected(zones.find(zone => zone.name === name)!);
    dialog.current?.showModal();
  }

  const mailHref = demo ? "/demo/mail" : "/admin/mail";
  return (
    <section aria-labelledby="agent-office-title">
      <div className="mb-3 flex items-center justify-between">
        <h1 id="agent-office-title" className="text-base font-bold sm:text-xl">
          <span className="mr-2 text-primary" aria-hidden>✦</span>에이전트 사무실
        </h1>
        <Link href={mailHref} className="flex items-center gap-1 text-sm font-semibold hover:underline min-[900px]:hidden">
          <Mail size={15} /> 메일 관리
        </Link>
      </div>
      <OfficeViewport>
        <div className="relative isolate min-w-[840px] [container-type:inline-size]">
          <Image src={office} alt="회의실을 중심으로 카페, 갤러리, 작업실과 우편실이 이어지는 도트 사무실" priority unoptimized className="block h-auto w-full drop-shadow-[0_12px_7px_rgba(49,70,50,0.20)]" />
          {demo && (
            <svg aria-hidden="true" viewBox={`0 0 ${office.width} ${office.height}`} className="absolute inset-0 size-full">
              {zones.map(zone => (
                <path key={zone.name} d={zone.path}
                  className="cursor-pointer fill-transparent transition-colors hover:fill-white/15"
                  onClick={() => openZone(zone.name)} />
              ))}
            </svg>
          )}
          <ul>
            {agents.map(agent => {
              const mail = agent.name === "메일관리자";
              const content = (
                <>
                  {"hair" in agent && <OfficeAvatar {...agent} flip={agent.x > office.width / 2} />}
                  <span className="absolute top-full flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,13px)] font-semibold text-[#28352d] shadow-md">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {agent.name}
                    {mail && <ArrowUpRight size={13} />}
                  </span>
                  <span className="absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-[#fffaf0] text-[#28352d] shadow-md px-2 py-1 text-xs group-hover:block group-focus-within:block">{agent.room}</span>
                </>
              );
              const marker = "flex h-[5cqw] w-[6cqw] items-end justify-center";
              return (
                <li key={agent.name}
                  className="group absolute -translate-x-1/2 -translate-y-full hover:z-10 focus-within:z-10"
                  style={{ left: agent.x / office.width * 100 + "%", top: agent.y / office.height * 100 + "%" }}>
                  {mail ? (
                    <Link href={mailHref} aria-label={agent.name}
                      className={`${marker} rounded-lg transition-transform motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-emerald-800`}>
                      {content}
                    </Link>
                  ) : demo ? (
                    <button type="button" aria-label={`${agent.name} · ${agent.zone} 목록`}
                      className={`${marker} cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-emerald-800`}
                      onClick={() => openZone(agent.zone)}>
                      {content}
                    </button>
                  ) : <div className={marker}>{content}</div>}
                </li>
              );
            })}
          </ul>
        </div>
      </OfficeViewport>
      {demo && (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {zones.map(zone => (
              <button type="button" key={zone.name} aria-haspopup="dialog" onClick={() => openZone(zone.name)}
                className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium hover:bg-muted">
                <span className="size-3 rounded-full" style={{ backgroundColor: zone.color }} />
                {zone.name}
              </button>
            ))}
          </div>
          <dialog ref={dialog} aria-labelledby="zone-title"
            className="m-auto w-[min(24rem,90vw)] rounded-2xl bg-background p-5 text-foreground shadow-xl backdrop:bg-black/40">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 id="zone-title" className="flex items-center gap-2 text-lg font-bold">
                <span className="size-3 rounded-full" style={{ backgroundColor: selected.color }} />
                {selected.name}
              </h2>
              <button type="button" aria-label="닫기" className="cursor-pointer rounded-lg p-2 hover:bg-muted" onClick={() => dialog.current?.close()}>
                <X size={18} />
              </button>
            </div>
            <ul aria-label="에이전트 목록" className="divide-y">
              {agents.filter(agent => agent.zone === selected.name).map(agent => (
                <li key={agent.name} className="flex items-center justify-between py-3 text-sm">
                  <strong>{agent.name}</strong>
                  {agent.name === "메일관리자" ? (
                    <Link href={mailHref} className="flex items-center gap-1 font-semibold text-primary hover:underline">
                      {agent.room}<ArrowUpRight size={15} />
                    </Link>
                  ) : <span className="text-muted-foreground">{agent.room}</span>}
                </li>
              ))}
            </ul>
          </dialog>
        </>
      )}
    </section>
  );
}
