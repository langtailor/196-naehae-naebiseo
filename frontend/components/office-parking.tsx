import { JobMarker } from "./lounge-job";
import { chatGPT, claude, gemini, grok } from "@/lib/ai-tools";
import { ToolPopover, toolMenus } from "./office-popover";
import { OfficeAvatar } from "./office-avatar";

const cars = [
  { bay: 3, service: chatGPT, roof: "#c1edff", paint: "#2776b5", highlight: "#65bcf2" },
  { bay: 1, service: claude, roof: "#ffe1bf", paint: "#ec934f", highlight: "#ffbd80" },
  { bay: 0, service: gemini, roof: "#fffdf6", paint: "#acbaca", highlight: "#f9fafc" },
];

function GrokParkingMark() {
  const [name, href] = grok;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name + " 바로가기 (새 탭)"}
      className="pointer-events-auto cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-amber-300">
      <title>Grok 바로가기</title>
      <g transform="matrix(1 .54 -1 .54 1381 805) scale(.81)" shapeRendering="geometricPrecision">
        <defs>
          <linearGradient id="parking-grok-silver" x1="0" y1="1" x2="1" y2="0">
            <stop stopColor="#888b91" />
            <stop offset=".35" stopColor="#e2e3e6" />
            <stop offset=".54" stopColor="#fff" />
            <stop offset="1" stopColor="#aaaeb6" />
          </linearGradient>
        </defs>
        <rect x="-22" y="-8" width="140" height="112" fill="transparent" />
        <rect y="4" width="96" height="96" rx="19" fill="#262836" />
        <rect width="96" height="96" rx="19" fill="#101014" stroke="#c4c6cb" strokeWidth="2" />
        <g transform="rotate(-90 48 48)">
          <path fill="url(#parking-grok-silver)" stroke="#fff" strokeWidth="1.5"
            d="M1 36C25 5 78 10 95 56V77Q95 95 77 95H19Q1 95 1 77Z" />
          <g fill="#09090b" transform="rotate(-32 56 48)">
            <rect x="39" y="30" width="13" height="32" rx="6.5" />
            <rect x="67" y="31" width="10" height="30" rx="5" />
          </g>
        </g>
      </g>
    </a>
  );
}

function ParkedCar({ bay, paint, highlight, roof, service }: (typeof cars)[number]) {
  const u = 34 + bay * 117;
  const [name, href, icon] = service;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name + " 바로가기 (새 탭)"}
      className="pointer-events-auto cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-amber-300">
      <title>{`${name} 바로가기`}</title>
      <g transform={`translate(${900 + u + 93} ${932 + (93 - u) * 0.54})`} stroke="#25243a" strokeWidth="3" strokeLinejoin="round">
        <path fill="#15182a" opacity=".46" pointerEvents="none" d="M-6 6 68-34 208 40 135 81Z" />
        <path fill={paint} d="M0-26 72-65 204 6V30l-72 39L0-2Z" />
        <path fill={highlight} d="M0-26 72-65 204 6l-72 39Z" />
        <path fill={paint} d="M12-20 31-44 99-80l20 10 34 44 18 14-68 37Z" />
        <path fill="#253850" d="M21-20 33-38 74-16 94 19Z" />
        <path stroke={paint} strokeWidth="5" d="M48-31v28" />
        <path fill={roof} d="M31-44 99-80l47 25-68 37Z" />
        <path fill="#29425a" d="M78-18 146-55 171-12 103 25Z" />
        <path fill="#7fb5c8" stroke="none" d="M84-17 145-50l5 9-61 33Zm17 24 58-32 3 6-58 32Z" />
        <image href={`/footer/${icon}`} transform="translate(58.5 -67) scale(1 .6)" width="60" height="60"
          className={service === claude ? "brightness-75 saturate-200" : undefined} />
        <path fill="#293047" d="M132 45 204 6v23l-72 40Z" />
        <g transform="translate(132 45) skewY(-28.37)" stroke="none">
          <path fill="#fff1a6" d="M4 3h16v8H4zm48 0h16v8H52Z" />
          <path fill="#d5e4ea" d="M26 11h20v8H26ZM3 20h66v3H3Z" />
        </g>
        <g transform="skewY(28.37)">
          <path stroke="none" fill="#ffcb67" d="M1-23h8v10H1zm120 0h8v8h-8Z" />
          <path d="M8-7h112M61-36v26M67-23h9M29-23h9" fill="none" strokeWidth="2" />
          {[25, 105].map(x => (
            <g key={x}>
              <ellipse cx={x} cy="-4" rx="13" ry="17" fill="#242032" />
              <ellipse cx={x} cy="-4" rx="8" ry="11" fill="#bcc9d5" />
              <ellipse cx={x} cy="-4" rx="2" ry="4" fill="#51536b" />
            </g>
          ))}
        </g>
      </g>
    </a>
  );
}

export function OfficeParking({ lounge }: { lounge: boolean }) {
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 1760 1160" shapeRendering="crispEdges"
        className="pointer-events-none absolute -z-10 left-0 top-0 h-auto w-[calc(100%*1760/1671)] drop-shadow-md">
        <path fill="#504354" stroke="#403039" strokeWidth="3" d="M900 1064 1214 1102 1744 816v18l-530 286-314-40Z" />
        <path fill="#ab8061" d="M900 1064 1214 1102v16l-314-40Z" />
        <path fill="#666879" stroke="#e1bc92" strokeWidth="5" d="M900 932 1430 646 1744 816 1214 1102 900 1064Z" />
        {/* 사무실 외벽에 평행한 인도, 주차면, 진입 차로 */}
        <g transform="matrix(1 -.54 1 .54 900 932)">
          <path fill="#dbb991" stroke="#91674f" strokeWidth="3" d="M0-10h530v73H0Z" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={i * 44 + 1} y="1" width="42" height="56" fill={i % 2 ? "#ffe2b6" : "#f6d4a5"} />
          ))}
          <path fill="#54596a" d="M0 68h530v166H0Z" />
          <path stroke="#fff4cf" strokeWidth="4" d="M14 75H482" />
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} stroke="#fff4cf" strokeWidth="4" d={`M${14 + i * 117} 73v157`} />
          ))}
          {Array.from({ length: 4 }, (_, i) => (
            <path key={i} stroke="#ffbe45" strokeDasharray="15 9" strokeWidth="7" d={`M${38 + i * 117} 84h66`} />
          ))}
          <path stroke="#ffe3a0" strokeWidth="4" strokeDasharray="25 16" d="M0 273h530" />
          <path fill="#fff4cf" d="M430 286h42v-7l20 12-20 12v-7h-42ZM492 250h-42v-7l-20 12 20 12v-7h42Z" />
          <path stroke="#ffedc6" strokeWidth="5" strokeDasharray="10 5" d="M503 74v150m10-150v150m10-150v150" />
        </g>
        <g transform="translate(953 1046)">
          <ellipse rx="20" ry="7" fill="#383543" />
          <path fill="#c8d6dd" stroke="#333047" strokeWidth="3" d="M-4 0v-62h8V0Z" />
          <rect x="-27" y="-100" width="54" height="54" rx="5" fill="#167D83" stroke="#fff9e7" strokeWidth="4" />
          <path fill="#fff9e7" fillRule="evenodd" d="M-12-89H8v4h5v16H8v4H-4v9h-8ZM-4-82v10h9v-10Z" />
        </g>
      </svg>
      <svg viewBox="0 0 1760 1160" shapeRendering="crispEdges" aria-label="AI 서비스 바로가기"
        className="pointer-events-none absolute left-0 top-0 h-auto w-[calc(100%*1760/1671)]">
        <GrokParkingMark />
        {cars.map(car => <ParkedCar key={car.bay} {...car} />)}
      </svg>
      <a href="https://www.perplexity.ai/" target="_blank" rel="noopener noreferrer"
        aria-label="Perplexity AI 검색 (새 탭)"
        style={{ left: 953 / 1671 * 100 + "%", top: 996 / 941 * 100 + "%" }}
        className="group pointer-events-auto absolute h-[6.3cqw] w-[3.6cqw] min-w-11 -translate-x-1/2 -translate-y-1/2 rounded focus-visible:outline-2 focus-visible:outline-teal-300">
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#fffaf0] px-2 py-1 text-xs font-semibold text-[#205358] shadow-md group-hover:block group-focus-visible:block">
          Perplexity · AI 검색 ↗
        </span>
      </a>
      {Object.values(toolMenus).map(menu => {
        const ai = menu === toolMenus.ai;
        const position = ai ? "bottom-[7%] left-[64%]" : "bottom-[21.4%] left-[79%]";
        const avatar = ai ? (
          <OfficeAvatar hair="#3a2839" shirt="#f39638" style="bun" flip={false} />
        ) : (
          <OfficeAvatar hair="#272139" shirt="#16a296" style="short" accessory="glasses" flip />
        );
        if (lounge) return (
          <JobMarker key={menu.id} title={ai ? "AI Specialist" : "DevOps"} placement="right"
            className={`absolute motion-safe:hover:-translate-y-1 ${position}`}>
            {avatar}
          </JobMarker>
        );
        return (
          <button key={menu.id} type="button" popoverTarget={menu.id} aria-haspopup="dialog"
            className={`absolute flex cursor-pointer justify-center rounded focus-visible:outline-2 focus-visible:outline-emerald-500 motion-safe:hover:-translate-y-1 ${position}`}>
            {avatar}
            <span className="absolute bottom-full left-3/4 flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,12px)] font-semibold text-[#28352d] shadow-md">
              <span className="size-1.5 rounded-full bg-emerald-400" />{menu.name}
            </span>
          </button>
        );
      })}
      {Object.values(toolMenus).map(menu => <ToolPopover key={menu.id} menu={menu} />)}
    </>
  );
}
