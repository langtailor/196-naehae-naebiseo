import Image from "next/image";
import { OfficePopover } from "./office-popover";
import { aiChatTools, aiExtensions } from "@/lib/ai-tools";
import { devTools, infraTools } from "@/lib/dev-tools";
import { OfficeAvatar } from "./office-avatar";

// 1층 원본의 12시와 3시 꼭짓점을 기준으로 외벽과 복층의 긴 변을 맞춘다.
const apexX = 835;
const cornerX = 1660;
const cornerY = 392;
const slope = cornerY / (cornerX - apexX);
const loftX = cornerX - 490;
const loftY = (loftX - apexX) * slope;

export const officeOutline = `polygon(0 0, ${apexX / 1671 * 100}% 0, ${cornerX / 1671 * 100}% ${cornerY / 941 * 100}%, 100% ${cornerY / 941 * 100}%, 100% 100%, 0 100%)`;

export function OfficeWallCap() {
  return (
    <g transform={`matrix(1 ${slope} 0 1 ${apexX} 0)`}>
      <rect width={cornerX - apexX} height="14" fill="#dba988" />
      <rect y="1" width={cornerX - apexX} height="9" fill="#fff0db" />
      <rect y="11" width={cornerX - apexX} height="2" fill="#efc7ab" />
    </g>
  );
}

const stations = [
  {
    id: "office-ai", name: "AI 도구", x: 1340,
    avatar: { hair: "#553670", shirt: "#9760db", style: "bun", accessory: "headset" },
    groups: [["AI 도구", aiChatTools], ["AI 확장", aiExtensions]],
  },
  {
    id: "office-devops", name: "데브옵스", x: 1585,
    avatar: { hair: "#263955", shirt: "#15769a", style: "cap", accessory: "glasses" },
    groups: [["개발 도구", devTools], ["인프라", infraTools]],
  },
] as const;

export function ToolLoft() {
  return (
    <>
      {/* 도면의 앞쪽 난간 밑변은 로컬 좌표 (0, 174)에서 시작한다. */}
      <svg aria-hidden="true" viewBox="0 0 1671 941" shapeRendering="crispEdges"
        className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        <g transform={`translate(${loftX} ${loftY}) scale(1 ${2 * slope}) translate(0 -174)`}>
          {/* 우측 끝을 1층 모서리에 연결하는 창과 기둥 */}
          <g transform="translate(490 419) skewY(-26.565)">
            <path fill="#80c8d4" stroke="#a87252" strokeWidth="4" d="M0 0h200v146H0Z" />
            <path fill="#c3f5f5" d="M10 85 62 12h15L10 108Zm128 35 50-70v21l-35 49Z" />
            {[0, 94, 188].map(x => (
              <rect key={x} x={x} width="12" height="146" fill="#ffdfbd" stroke="#c69675" strokeWidth="2" />
            ))}
            <path fill="#ac714b" d="M0 140h200v7H0z" />
          </g>
          <path fill="#965334" stroke="#683d2d" strokeWidth="3" d="M0 174 690 319v16l-200 100L0 190Z" />
          <path fill="#d6915e" d="M0 174l490 245v14L0 188Z" />
          <path fill="#fff0cd" stroke="#c27b50" strokeWidth="3" d="M0 174 200 74l490 245-200 100Z" />
          <path fill="#f7dfb9" stroke="#ad8053" strokeWidth="3" d="M16 174 200 82l474 237-184 92Z" />
          <path fill="none" stroke="#e0b584" strokeWidth="2" d="M30 174 200 89l460 230-170 85Z" />
          <g transform="translate(0 86) skewY(-26.565)">
            <path fill="#ffe1be" stroke="#aa7054" strokeWidth="3" d="M0 0h200v88H0z" />
            <path fill="#fff5de" d="M0 0h200v9H0z" />
            <path fill="#af6e45" d="M0 80h200v8H0z" />
            <g transform="translate(-12 5)">
              <rect x="45" y="14" width="135" height="52" fill="#14253c" stroke="#654531" strokeWidth="5" />
              <g stroke="#c597ff" strokeWidth="3" fill="#e8dcff">
                <path fill="none" d="M58 42 89 27l45 26 30-13-30-14-45 27Z" />
                {[[58,42],[89,27],[89,53],[134,26],[134,53],[164,40]].map(([x,y]) =>
                  <circle key={x+"-"+y} cx={x} cy={y} r="4" />)}
              </g>
            </g>
          </g>
          <g transform="translate(200 -14) skewY(26.565)">
            <path fill="#ecc4a3" stroke="#aa7054" strokeWidth="3" d="M0 0h490v88H0z" />
            <path fill="#fff5de" d="M0 0h490v9H0z" />
            <path fill="#af6e45" d="M0 80h490v8H0z" />
            <rect x="16" y="16" width="195" height="56" fill="#74cedc" stroke="#956245" strokeWidth="5" />
            <path fill="#bdf3ff" d="M20 64 62 19h19L34 69H20zm104 5 47-50h9l-47 50Z" />
            <path fill="#ffebcd" d="M78 17h6v54h-6zm65 0h6v54h-6z" />
            <rect x="226" y="16" width="94" height="56" fill="#74cedc" stroke="#956245" strokeWidth="5" />
            <path fill="#bdf3ff" d="M230 64 272 19h19l-47 50h-14Z" />
            <rect x="340" y="18" width="134" height="52" fill="#14253c" stroke="#654531" strokeWidth="5" />
            {[24,39,54].map(y => (
              <g key={y} transform={`translate(346 ${y})`}>
                <path fill="#345277" d="M0 0h122v10H0z" />
                <path fill="#51efcb" d="M6 3h5v4H6zm10 0h5v4h-5zm20 0h65v3H36z" />
                <path fill="#ffba52" d="M108 2h8v6h-8z" />
              </g>
            ))}
          </g>
          {[490, 200].map(length => (
            <g key={length} transform={length === 490 ? "translate(0 174) skewY(26.565)" : "translate(690 319) scale(-1 1) skewY(26.565)"}>
              <rect y="-32" width={length} height="32" fill="#91f5fc" opacity=".35" />
              <rect y="-36" width={length} height="6" fill="#805238" />
              <rect y="-36" width={length} height="3" fill="#efb271" />
              {[0, length / 2, length - 5].map(x => <rect key={x} x={x} y="-31" width="5" height="31" fill="#805238" />)}
            </g>
          ))}
          <g transform="translate(290 145)">
            <rect x="178" y="215" width="44" height="30" rx="4" stroke="#cf9958" strokeWidth="3" fill="#352c2c" />
            <path fill="#fff1c6" d="M187 221h11v10h-7v4h7v4h-11v-11h7v-3h-7zm15 0h11v4h-7v3h6v4h-6v7h-4z" />
          </g>
        </g>
      </svg>
      {stations.map(({ id, name, x, avatar, groups }) => (
        <div key={id}>
          <button type="button" popoverTarget={id} aria-label={name} aria-haspopup="dialog"
            style={{ left: x / 1671 * 100 + "%", top: ((x - apexX) * slope - 95) / 941 * 100 + "%" }}
            className="absolute flex h-[5cqw] w-[7cqw] -translate-x-1/2 -translate-y-full cursor-pointer justify-center rounded focus-visible:outline-2 focus-visible:outline-emerald-500 motion-safe:hover:-mt-1">
            <OfficeAvatar {...avatar} flip={x > 1415} />
            <span className="absolute top-full flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,12px)] font-semibold text-[#28352d] shadow-md">
              <span className="size-1.5 rounded-full bg-emerald-400" />{name}
            </span>
          </button>
          <OfficePopover id={id} title={name + " 바로가기"}>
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
          </OfficePopover>
        </div>
      ))}
    </>
  );
}
