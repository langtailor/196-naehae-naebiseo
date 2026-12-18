import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import office from "@/assets/agent-office.webp";
import { OfficeViewport } from "./office-viewport";
import { OfficeAvatar } from "./office-avatar";

// Coordinates mark the character's feet in the original office illustration.
const agents = [
  { name: "프로듀서", room: "공지사항", x: 831, y: 293, hair: "#403239", shirt: "#334768", style: "short", accessory: "tie" },
  { name: "바리스타", room: "자유 게시판", x: 477, y: 383, hair: "#834a30", shirt: "#fff7e2", style: "bun", accessory: "apron" },
  { name: "취미 사진작가", room: "출사 게시판", x: 611, y: 333, hair: "#382836", shirt: "#517a55", style: "cap", accessory: "camera" },
  { name: "정보 강사", room: "정보 게시판", x: 393, y: 490, hair: "#423346", shirt: "#467b9f", style: "short", accessory: "glasses" },
  { name: "거래 중개자", room: "중고거래 게시판", x: 1090, y: 375, hair: "#503936", shirt: "#347369", style: "short", accessory: "tie" },
  { name: "심사위원", room: "포트 배틀", x: 663, y: 451, hair: "#87869a", shirt: "#594979", style: "short", accessory: "glasses" },
  { name: "아나운서", room: "포트컵", x: 1015, y: 482, hair: "#4c3039", shirt: "#d54f6c", style: "bob", accessory: "headset" },
  { name: "게이머", room: "미니게임", x: 551, y: 683, hair: "#403754", shirt: "#6952bd", style: "short", accessory: "headset" },
  { name: "필름 사진작가", room: "암실", x: 681, y: 554, hair: "#784637", shirt: "#cc6640", style: "bob", accessory: "camera" },
  { name: "도슨트", room: "사진 갤러리", x: 209, y: 536, hair: "#36243a", shirt: "#328d8d", style: "bun", accessory: "glasses" },
  { name: "메일관리자", room: "메일 관리", x: 1322, y: 502, hair: "#413344", shirt: "#2862ba", style: "cap", accessory: "mail" },
  { name: "디자이너", room: "작업실", x: 1078, y: 647, hair: "#944a31", shirt: "#e38e22", style: "bun" },
  { name: "헤드헌터", room: "포트 프로필", x: 837, y: 663, hair: "#2c2b3d", shirt: "#425276", style: "bob", accessory: "tie" },
  { name: "우체통", room: "우편함", x: 1536, y: 506 },
] as const;

export function AgentOffice({ demo = false }: { demo?: boolean }) {
  const mailHref = demo ? "/demo/mail" : "/admin/mail";
  return (
    <section aria-labelledby="agent-office-title" className="overflow-hidden rounded-2xl bg-[#100e18] text-white">
      <div className="relative">
        <h1 id="agent-office-title" className="absolute top-4 left-5 z-10 text-base font-bold sm:text-xl">
          <span className="mr-2 text-[#ffcc59]" aria-hidden>✦</span>에이전트 사무실
        </h1>
        <Link href={mailHref} className="absolute top-4 right-4 z-10 flex items-center gap-1 text-sm font-semibold hover:underline min-[900px]:hidden">
          <Mail size={15} /> 메일 관리
        </Link>
      </div>
      <OfficeViewport>
        <div className="relative isolate min-w-[840px] [container-type:inline-size]">
          <Image src={office} alt="회의실을 중심으로 카페, 갤러리, 작업실과 우편실이 이어지는 도트 사무실" priority unoptimized className="block h-auto w-full" />
          <ul>
            {agents.map(agent => {
              const mail = agent.name === "메일관리자";
              const content = (
                <>
                  {"hair" in agent && <OfficeAvatar {...agent} flip={agent.x > office.width / 2} />}
                  <span className={`absolute top-full flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[clamp(10px,1cqw,13px)] font-semibold shadow-md ${mail ? "bg-[#ffcf59] text-[#23182a]" : "bg-[#191624]/95"}`}>
                    <span className={`size-1.5 rounded-full ${mail ? "bg-[#523511]" : "bg-emerald-400"}`} />
                    {agent.name}
                    {mail && <ArrowUpRight size={13} />}
                  </span>
                  <span className="absolute bottom-full mb-1 hidden whitespace-nowrap rounded bg-black/90 px-2 py-1 text-xs group-hover:block group-focus-within:block">{agent.room}</span>
                </>
              );
              const marker = "flex h-[5cqw] w-[6cqw] items-end justify-center";
              return (
                <li key={agent.name}
                  className="group absolute -translate-x-1/2 -translate-y-full hover:z-10 focus-within:z-10"
                  style={{ left: agent.x / office.width * 100 + "%", top: agent.y / office.height * 100 + "%" }}>
                  {mail ? (
                    <Link href={mailHref} aria-label={agent.name}
                      className={`${marker} rounded-lg transition-transform motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#ffcf59]`}>
                      {content}
                    </Link>
                  ) : <div className={marker}>{content}</div>}
                </li>
              );
            })}
          </ul>
        </div>
      </OfficeViewport>
    </section>
  );
}
