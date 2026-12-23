import Image from "next/image";
import { X } from "lucide-react";
import { aiChatTools, aiExtensions } from "@/lib/ai-tools";
import { devTools, infraTools } from "@/lib/dev-tools";
import { OfficeAvatar } from "./office-avatar";
import styles from "./office-life.module.css";

const stations = [
  {
    id: "office-ai", name: "AI 도구", x: 72,
    avatar: { hair: "#553670", shirt: "#9760db", style: "bun", accessory: "headset" },
    groups: [["AI 도구", aiChatTools], ["AI 확장", aiExtensions]],
  },
  {
    id: "office-devops", name: "데브옵스", x: 82,
    avatar: { hair: "#263955", shirt: "#15769a", style: "cap", accessory: "glasses" },
    groups: [["개발 도구", devTools], ["인프라", infraTools]],
  },
] as const;

export function ToolLoft() {
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 400 300" shapeRendering="crispEdges"
        className="pointer-events-none absolute left-[65%] top-[1%] w-[24%] drop-shadow-md">
        {/* 기존 벽과 같은 기울기의 복층 바닥과 유리 난간 */}
        <path fill="#965334" stroke="#683d2d" strokeWidth="3" d="M4 176h392v20l-196 98L4 196Z" />
        <path fill="#d6915e" d="M4 176l196 98v17L4 193Z" />
        <path fill="#fff0cd" stroke="#c27b50" strokeWidth="3" d="M4 176 200 78l196 98-196 98Z" />
        <path fill="#26455b" stroke="#ad8053" strokeWidth="3" d="M20 176 200 86l180 90-180 90Z" />
        <path fill="none" stroke="#74b4b5" strokeWidth="2" d="M34 176 200 93l166 83-166 83Z" />
        {[false, true].map(right => (
          <g key={String(right)} transform={right ? "translate(400 0) scale(-1 1)" : undefined}>
            <g transform="translate(4 100) skewY(-26.565)">
              <path fill={right ? "#ecc4a3" : "#ffe1be"} stroke="#aa7054" strokeWidth="3" d="M0 0h196v78H0z" />
              <path fill="#fff5de" d="M0 0h196v9H0z" />
              <path fill="#af6e45" d="M0 70h196v8H0z" />
              <rect x="45" y="14" width="135" height="52" fill="#14253c" stroke="#654531" strokeWidth="5" />
              {right ? [20,35,50].map(y => (
                <g key={y} transform={`translate(51 ${y})`}>
                  <path fill="#345277" d="M0 0h122v10H0z" />
                  <path fill="#51efcb" d="M6 3h5v4H6zm10 0h5v4h-5zm20 0h65v3H36z" />
                  <path fill="#ffba52" d="M108 2h8v6h-8z" />
                </g>
              )) : (
                <g stroke="#c597ff" strokeWidth="3" fill="#e8dcff">
                  <path fill="none" d="M58 42 89 27l45 26 30-13-30-14-45 27Z" />
                  {[[58,42],[89,27],[89,53],[134,26],[134,53],[164,40]].map(([x,y]) =>
                    <circle key={x+"-"+y} cx={x} cy={y} r="4" />)}
                </g>
              )}
            </g>
            <g transform="translate(4 176) skewY(26.565)">
              <path fill="#91f5fc" opacity=".35" d="M0 0v-32h196V0Z" />
              <path fill="#805238" d="M0 0v-36h196v6H6V0Zm192 0v-30h4V0ZM50 0v-30h5V0Z" />
              <path fill="#efb271" d="M0-36h196v3H0Z" />
            </g>
          </g>
        ))}
        <rect x="178" y="215" width="44" height="30" rx="4" stroke="#cf9958" strokeWidth="3" fill="#352c2c" />
        <path fill="#fff1c6" d="M187 221h11v10h-7v4h7v4h-11v-11h7v-3h-7zm15 0h11v4h-7v3h6v4h-6v7h-4z" />
      </svg>
      {stations.map(({ id, name, x, avatar, groups }) => (
        <div key={id}>
          <button type="button" popoverTarget={id} aria-label={name} aria-haspopup="dialog"
            style={{ left: x + "%" }}
            className="absolute top-[18%] flex h-[5cqw] w-[7cqw] -translate-x-1/2 -translate-y-full cursor-pointer justify-center rounded focus-visible:outline-2 focus-visible:outline-emerald-500 motion-safe:hover:-mt-1">
            <OfficeAvatar {...avatar} flip={x > 77} />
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
