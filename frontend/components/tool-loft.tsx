import Image from "next/image";
import { X } from "lucide-react";
import { aiChatTools, aiExtensions } from "@/lib/ai-tools";
import { devTools, infraTools } from "@/lib/dev-tools";
import { OfficeAvatar } from "./office-avatar";
import styles from "./office-life.module.css";

const stations = [
  {
    id: "office-ai", name: "AI 도구", x: 1250, y: 158,
    avatar: { hair: "#553670", shirt: "#9760db", style: "bun", accessory: "headset" },
    groups: [["AI 도구", aiChatTools], ["AI 확장", aiExtensions]],
  },
  {
    id: "office-devops", name: "데브옵스", x: 1440, y: 253,
    avatar: { hair: "#263955", shirt: "#15769a", style: "cap", accessory: "glasses" },
    groups: [["개발 도구", devTools], ["인프라", infraTools]],
  },
] as const;

export function ToolLoft() {
  return (
    <>
      {/* 1층 도면 좌표에 맞춰 긴 변 380, 짧은 변 160을 2:1로 투영한다. */}
      <svg aria-hidden="true" viewBox="0 0 1671 941" shapeRendering="crispEdges"
        className="pointer-events-none absolute inset-0 size-full">
        <g transform="translate(1120 0)">
          {/* 우측 끝을 1층 모서리에 연결하는 창과 기둥 */}
          <path fill="#80c8d4" stroke="#a87252" strokeWidth="4" d="M428 339 538 284v110Z" />
          <path fill="#c3f5f5" d="m465 351 47-48 14-7-58 57zm12 7 53-54v10l-47 47Z" />
          <path fill="#ffdfbd" stroke="#c69675" strokeWidth="2" d="M480 312h6v53h-6zm41-20h17v102l-17-9Z" />
          <path fill="#965334" stroke="#683d2d" strokeWidth="3" d="M0 174 540 284v16l-160 80L0 190Z" />
          <path fill="#d6915e" d="M0 174l380 190v14L0 188Z" />
          <path fill="#fff0cd" stroke="#c27b50" strokeWidth="3" d="M0 174 160 94l380 190-160 80Z" />
          <path fill="#26455b" stroke="#ad8053" strokeWidth="3" d="M16 174 160 102l364 182-144 72Z" />
          <path fill="none" stroke="#74b4b5" strokeWidth="2" d="M30 174 160 109l350 175-130 65Z" />
          <g transform="translate(0 86) skewY(-26.565)">
            <path fill="#ffe1be" stroke="#aa7054" strokeWidth="3" d="M0 0h160v88H0z" />
            <path fill="#fff5de" d="M0 0h160v9H0z" />
            <path fill="#af6e45" d="M0 80h160v8H0z" />
            <g transform="translate(-32 5)">
              <rect x="45" y="14" width="135" height="52" fill="#14253c" stroke="#654531" strokeWidth="5" />
              <g stroke="#c597ff" strokeWidth="3" fill="#e8dcff">
                <path fill="none" d="M58 42 89 27l45 26 30-13-30-14-45 27Z" />
                {[[58,42],[89,27],[89,53],[134,26],[134,53],[164,40]].map(([x,y]) =>
                  <circle key={x+"-"+y} cx={x} cy={y} r="4" />)}
              </g>
            </g>
          </g>
          <g transform="translate(160 6) skewY(26.565)">
            <path fill="#ecc4a3" stroke="#aa7054" strokeWidth="3" d="M0 0h380v88H0z" />
            <path fill="#fff5de" d="M0 0h380v9H0z" />
            <path fill="#af6e45" d="M0 80h380v8H0z" />
            <rect x="16" y="16" width="195" height="56" fill="#74cedc" stroke="#956245" strokeWidth="5" />
            <path fill="#bdf3ff" d="M20 64 62 19h19L34 69H20zm104 5 47-50h9l-47 50Z" />
            <path fill="#ffebcd" d="M78 17h6v54h-6zm65 0h6v54h-6z" />
            <rect x="230" y="18" width="134" height="52" fill="#14253c" stroke="#654531" strokeWidth="5" />
            {[24,39,54].map(y => (
              <g key={y} transform={`translate(236 ${y})`}>
                <path fill="#345277" d="M0 0h122v10H0z" />
                <path fill="#51efcb" d="M6 3h5v4H6zm10 0h5v4h-5zm20 0h65v3H36z" />
                <path fill="#ffba52" d="M108 2h8v6h-8z" />
              </g>
            ))}
          </g>
          {[380, 160].map(length => (
            <g key={length} transform={length === 380 ? "translate(0 174) skewY(26.565)" : "translate(540 284) scale(-1 1) skewY(26.565)"}>
              <rect y="-32" width={length} height="32" fill="#91f5fc" opacity=".35" />
              <rect y="-36" width={length} height="6" fill="#805238" />
              <rect y="-36" width={length} height="3" fill="#efb271" />
              {[0, length / 2, length - 5].map(x => <rect key={x} x={x} y="-31" width="5" height="31" fill="#805238" />)}
            </g>
          ))}
          <g transform="translate(180 90)">
            <rect x="178" y="215" width="44" height="30" rx="4" stroke="#cf9958" strokeWidth="3" fill="#352c2c" />
            <path fill="#fff1c6" d="M187 221h11v10h-7v4h7v4h-11v-11h7v-3h-7zm15 0h11v4h-7v3h6v4h-6v7h-4z" />
          </g>
        </g>
      </svg>
      {stations.map(({ id, name, x, y, avatar, groups }) => (
        <div key={id}>
          <button type="button" popoverTarget={id} aria-label={name} aria-haspopup="dialog"
            style={{ left: x / 1671 * 100 + "%", top: y / 941 * 100 + "%" }}
            className="absolute flex h-[5cqw] w-[7cqw] -translate-x-1/2 -translate-y-full cursor-pointer justify-center rounded focus-visible:outline-2 focus-visible:outline-emerald-500 motion-safe:hover:-mt-1">
            <OfficeAvatar {...avatar} flip={x > 1350} />
            <span className="absolute top-full flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,12px)] font-semibold text-[#28352d] shadow-md">
              <span className="size-1.5 rounded-full bg-emerald-400" />{name}
            </span>
          </button>
          <div id={id} role="dialog" popover="auto" aria-label={name + " 바로가기"} className={`${styles.bubble} ${styles.shortcuts}`}>
            <div className="col-span-2 flex items-center justify-between pl-1">
              <h2 className="text-base font-bold">{name} 바로가기</h2>
              <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="닫기" className="cursor-pointer rounded p-2 hover:bg-black/10">
                <X size={18} />
              </button>
            </div>
            {groups.map(([title, links]) => (
              <section key={title}>
                <h3><i aria-hidden />{title}</h3>
                {links.map(([label, href, icon]) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                    <Image src={`/footer/${icon}`} width={20} height={20} unoptimized alt="" />
                    {label}
                  </a>
                ))}
              </section>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
