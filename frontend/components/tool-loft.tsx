import { ToolPopover, toolMenus } from "./office-popover";
import familyOffice from "@/assets/family-office.webp";
import { quantSeat } from "./family-office";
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
    x: 1327,
    avatar: { hair: "#553670", shirt: "#9760db", style: "bun", accessory: "headset" },
  },
  { name: quantSeat.name + " · " + quantSeat.role, href: quantSeat.href, x: 1490, avatar: quantSeat },
  {
    menu: toolMenus.devops, x: 1660,
    avatar: { hair: "#263955", shirt: "#15769a", style: "cap", accessory: "glasses" },
  },
] as const;

export function ToolLoft() {
  return (
    <>
      {/* 도면의 앞쪽 난간 밑변은 로컬 좌표 (0, 174)에서 시작한다. */}
      <svg aria-hidden="true" viewBox="0 0 1671 941" shapeRendering="crispEdges"
        className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        <g transform={`translate(${loftX} ${loftY}) scale(1 ${2 * slope}) translate(0 -174)`}>
          <path fill="#965334" stroke="#683d2d" strokeWidth="3" d="M0 174 690 319v16l-200 100L0 190Z" />
          <path fill="#d6915e" d="M0 174l490 245v14L0 188Z" />
          <path fill="#fff0cd" stroke="#c27b50" strokeWidth="3" d="M0 174 200 74l490 245-200 100Z" />
          <defs>
            <pattern id="loft-tiles" width="60" height="30" patternUnits="userSpaceOnUse">
              <rect width="60" height="30" fill="#d2d7dc" />
              <path d="M0 15 30 0 60 15 30 30Z" stroke="#eaf0f3" fill="none" strokeWidth="2" />
            </pattern>
          </defs>
          <path fill="url(#loft-tiles)" stroke="#ad8053" strokeWidth="3" d="M10 174 200 79l480 240-190 95Z" />
          <g transform="translate(0 62) skewY(-26.565)">
            <path fill="#ffe1be" stroke="#aa7054" strokeWidth="3" d="M0 0h200v112H0z" />
            <path fill="#fff5de" d="M0 0h200v9H0z" />
            <path fill="#af6e45" d="M0 104h200v8H0z" />
            <rect x="27" y="21" width="146" height="67" fill="#172030" stroke="#aa6b2d" strokeWidth="6" />
            {[25, 44, 32, 52, 39, 60].map((height, i) => (
              <rect key={i} x={42 + i * 21} y={84 - height} width="12" height={height} fill={i === 2 || i === 4 ? "#e95343" : "#3bc692"} />
            ))}
          </g>
          <g transform="translate(200 -38) skewY(26.565)">
            <path fill="#ecc4a3" stroke="#aa7054" strokeWidth="3" d="M0 0h490v112H0z" />
            <path fill="#fff5de" d="M0 0h490v9H0z" />
            <path fill="#af6e45" d="M0 104h490v8H0z" />
            <MarketDisplay />
          </g>
          <MarketDecor />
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
      {stations.map(station => {
        const { x, avatar } = station;
        const style = { left: x / 1671 * 100 + "%", top: ((x - apexX) * slope - 82) / 941 * 100 + "%" };
        if (!("menu" in station) && !("href" in station)) {
          return (
            <div key={x} style={style} className="pointer-events-none absolute -translate-x-1/2 -translate-y-full">
              <OfficeAvatar {...avatar} flip={false} />
            </div>
          );
        }
        const name = "menu" in station ? station.menu.name : station.name;
        const marker = "absolute flex h-[5cqw] w-[7cqw] -translate-x-1/2 -translate-y-full cursor-pointer justify-center rounded focus-visible:outline-2 focus-visible:outline-emerald-500 motion-safe:hover:-mt-1";
        const content = (
          <>
            <OfficeAvatar {...avatar} flip={x > 1415} />
            <span className="absolute top-full flex items-center gap-1 whitespace-nowrap rounded bg-[#fffaf0] px-1.5 py-0.5 text-[clamp(10px,1cqw,12px)] font-semibold text-[#28352d] shadow-md">
              <span className="size-1.5 rounded-full bg-emerald-400" />{name}
            </span>
          </>
        );
        return "menu" in station ? (
          <div key={name}>
            <button type="button" popoverTarget={station.menu.id} aria-label={name} aria-haspopup="dialog" style={style} className={marker}>
              {content}
            </button>
            <ToolPopover menu={station.menu} />
          </div>
        ) : (
          <a key={name} href={station.href} target="_blank" rel="noopener noreferrer" style={style} className={marker}>
            {content}
          </a>
        );
      })}
    </>
  );
}

// 장식용 시세 차트
const prices = [42, 36, 40, 32, 23, 33, 39, 48, 54, 50, 41, 36, 38, 29, 24, 21, 25, 31, 43, 48, 46, 51, 58, 55, 46, 42, 40, 33, 37, 24, 21, 28, 36, 39, 44, 48, 51, 49, 42, 36, 32, 38, 31, 25, 28, 19];

function MarketDisplay() {
  return (
    <g transform="translate(20 15)">
      <rect width="450" height="88" rx="3" fill="#f4be5d" stroke="#683c18" strokeWidth="4" />
      <rect x="5" y="5" width="440" height="78" fill="#101621" stroke="#613415" strokeWidth="2" />
      <path d="M8 23H443M8 42H443M8 61H443" stroke="#263043" />
      {prices.slice(1).map((close, i) => {
        const open = prices[i];
        const color = close < open ? "#30cc65" : "#ee4946";
        return (
          <g key={i} transform={`translate(${16 + i * 9.5} 0)`} fill={color}>
            <path d="M0 7V82" stroke="#263043" />
            <path d={`M0 ${Math.min(open, close) - 5}V${Math.max(open, close) + 5}`} stroke={color} strokeWidth="2" />
            <rect x="-3" y={Math.min(open, close)} width="6" height={Math.abs(open - close)} />
            <rect x="-3" y={77 - Math.abs(open - close)} width="6" height={5 + Math.abs(open - close)} opacity=".7" />
          </g>
        );
      })}
      <path d="M12 53 Q50 31 90 47 T170 37 T260 51 T340 36 T440 40" stroke="#f2bd54" strokeWidth="2" fill="none" />
    </g>
  );
}

function MarketDecor() {
  return (
    <>
      {/* 기존 랭퀀트 방에서 황소와 금화만 표시한다. */}
      <svg x="25" y="84" width="102" height="94" viewBox="1030 232 102 94">
        <clipPath id="loft-bull">
          <path d="M1030 300V283L1048 274 1043 263 1046 243 1055 233 1087 237 1111 244 1124 239 1117 255 1119 266 1110 271 1132 282V300L1084 325Z" />
        </clipPath>
        <image href={familyOffice.src} width={familyOffice.width} height={familyOffice.height} clipPath="url(#loft-bull)" />
      </svg>
      <path d="M548 279 597 255 644 278V296L595 321 548 297Z" fill="#291a16" stroke="#764320" strokeWidth="2" />
      <path d="M548 279 595 302 644 278 597 255Z" fill="#935020" stroke="#f6c45d" strokeWidth="3" />
      <path d="M548 295 595 318 644 294" fill="none" stroke="#d99b51" strokeWidth="2" />
      <svg x="546" y="220" width="100" height="98" viewBox="1226 298 100 98">
        <clipPath id="loft-coins">
          <path d="M1228 374V357L1243 348V333L1251 327H1269L1267 309 1279 298 1296 306 1299 320 1316 321 1323 330V360L1262 390Z" />
        </clipPath>
        <image href={familyOffice.src} width={familyOffice.width} height={familyOffice.height} clipPath="url(#loft-coins)" />
      </svg>
    </>
  );
}
