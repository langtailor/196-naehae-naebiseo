import { OfficeAvatar } from "./office-avatar";

function GardenTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse rx="42" ry="16" fill="#314d23" opacity=".32" />
      <path fill="#804424" stroke="#4a3023" strokeWidth="3" d="M-14 0v-5h6v-30l-15-16h9l10 8v-24H7v29l17-14v9L8-27v21h6v6Z" />
      <path fill="#cb8050" d="M-5-36h5v32h-5z" />
      {[[0,-92],[-25,-72],[23,-74],[0,-60]].map(([dx,dy]) => (
        <g key={dx} transform={`translate(${dx} ${dy})`}>
          <path fill="#497330" stroke="#304b23" strokeWidth="3" d="M-29 6v-16h7v-10h11v-7h21v6h11v8h7v22h-6v8H12v6H-9v-5h-13V6Z" />
          <path fill="#87ac36" d="M-26 3v-11h7v-10h11v-6H7v6h11v9h6v8h-8v7H3v6H-8V6h-7V3Z" />
          <path fill="#d3e65a" d="M-17-8v-8h12v-5h8v8h-9v5ZM4-5h9v6H4Z" />
        </g>
      ))}
    </g>
  );
}

function Lantern({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="13" ry="5" fill="#473523" opacity=".4" />
      <path fill="#373241" d="M-9 0v-6h6v-30h-6v-22h-5v-5h6v-5h6v-5h4v5h6v5h6v5H9v22H3v30h6v6Z" />
      <path fill="#ffcf63" d="M-6-56H6v16H-6z" />
      <path fill="#fffad4" d="M-5-55h6v12h-6z" />
    </g>
  );
}

export function GardenDeck() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1671 1160" shapeRendering="crispEdges"
      className="pointer-events-none absolute left-0 top-0 h-auto w-full drop-shadow-md">
      {/* 원본 사무실 아래로 뒷변을 살짝 겹쳐 바닥 사이에 틈이 생기지 않게 한다. */}
      <path fill="#9b5737" stroke="#744129" strokeWidth="3" d="M20 691v18l800 432 80-43v-18Z" />
      <path fill="#d38c55" d="M20 691v16l800 432v-16Z" />
      <path fill="#ffdeb0" stroke="#ae7045" strokeWidth="3" d="M180 605 900 927v153l-80 43L20 691Z" />
      <path fill="#a5bd57" stroke="#778943" strokeWidth="3" d="M180 613 893 933v143l-73 39L34 691Z" />
      <g transform="matrix(1 .54 -1 .54 180 605)">
        <path fill="#6a943e" d="M10 12h300v32H10zm0 101h294v37H10zm402 0h350v37H412Z" />
        <path fill="#c19b72" d="M320 0h72v160h-72zM60 56h629v48H60z" />
        {[[62, 7], [394, 8]].map(([start, count]) => (
          <g key={start}>
            {Array.from({ length: count }, (_, i) => (
              <rect key={i} x={start + i * 37} y="58" width="34" height="44" rx="4" fill={i % 2 ? "#ffe5bf" : "#f5d3a5"} />
            ))}
          </g>
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x="322" y={2 + i * 27} width="68" height="24" fill="#ffe4b9" />
        ))}
      </g>
    </svg>
  );
}

function CoffeeBreak() {
  return (
    <g>
      {[false, true].map(right => (
        <g key={String(right)} transform={right ? "translate(329 683) scale(3)" : "translate(268 650) scale(3)"}>
          {/* 다리는 산책로 쪽으로, 상체는 서로를 향하게 한다. */}
          <ellipse cx="5" cy="28" rx="8" ry="2" fill="#604027" opacity=".32" />
          <path fill="#252238" d="M5 19h11v4h-3v2h-2v4H4v-2H0v-3h2v-3h3Z" />
          <path fill="#475276" d="M5 20h9v2h-4v4H7v-4H5v2H3v-2h2Z" />
          <path fill="#faf1da" d="M1 25h4v1H1zm4 2h5v1H5z" />
          <g transform={right ? "translate(20 0) scale(-1 1)" : undefined}>
            <svg width="20" height="21" overflow="hidden" className="[&>svg]:h-[28px] [&>svg]:w-[20px]">
              <OfficeAvatar hair={right ? "#834331" : "#363049"} shirt={right ? "#de6459" : "#288580"}
                style={right ? "bun" : "short"} flip={false} />
            </svg>
            <g transform={right ? "translate(-1 2)" : "translate(0 -1)"}>
              <path fill="#fffaf0" stroke="#372839" d="M12 14h6v5h-1v1h-4v-1h-1Zm6 1h2v3h-2" />
              <path fill="#804324" d="M13 15h4v1.5h-4z" />
              <path fill="#ffca98" stroke="#372839" d="M9 17h4v3H9z" />
            </g>
          </g>
        </g>
      ))}
    </g>
  );
}

export function GardenDetails() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1671 1160" shapeRendering="crispEdges"
      className="pointer-events-none absolute left-0 top-0 h-auto w-full">
      <g transform="matrix(1 .54 -1 .54 159 617)">
        {/* 나무 벤치 */}
        <rect x="134" y="18" width="102" height="31" fill="#3b4228" opacity=".5" />
        <path stroke="#4a3022" strokeWidth="7" d="M141 22V6m88 16V6m-88 38V28m88 16V28" />
        <path fill="#bc6a37" stroke="#66391d" strokeWidth="3" d="M130 0h110v30H130z" />
        <path stroke="#efab62" strokeWidth="4" d="M132 6h106M132 16h106M132 26h106" />
      </g>
      <g transform="translate(289 687) skewY(28.37)" stroke="#603722" strokeWidth="3">
        <path fill="#824122" d="M6-28h6V2H6zm92 0h6V2h-6z" />
        <path fill="#de8c48" d="M0-30h110v10H0zm0 13h110v10H0z" />
      </g>
      <CoffeeBreak />
      {[0,1,2].map(i => (
        <g key={i} transform={`translate(${340 - i * 11} ${864 + i * 10}) skewY(28.37)`}>
          <path fill="#ad7048" d="M0 0h72v5H0z" />
          <path fill="#ffe0ab" stroke="#b3784c" d="M0 0h72L61 12H-11Z" />
          <path fill="#b87c4b" d="M-11 12h72v5h-72z" />
        </g>
      ))}
      <GardenTree x={123} y={710} />
      <GardenTree x={225} y={688} scale={0.61} />
      <GardenTree x={845} y={1030} scale={0.82} />
      {[[0, 13], [390, 17]].map(([offset, count]) => (
        <g key={offset} transform={`translate(${offset} ${offset * 0.54})`}>
          {Array.from({ length: count }, (_, i) => (
            <g key={i} transform={`translate(${72 + i * 20} ${705 + i * 10.8})`}>
              <path fill="#42652c" d="M-14 0v-11h6v-7H6v6h8V1H6v4H-7V0Z" />
              <path fill="#92c54b" d="M-11-11h9v8h-6v-4h-3zm17 2h6v6H6z" />
              <path fill={["#fff0bf","#fb8492","#ffbc42"][i % 3]} d="M-6-14v-6h4v-4h6v4h4v6H4v4h-6v-4Z" />
              <path fill="#fcdd63" d="M-1-19h5v5h-5z" />
            </g>
          ))}
        </g>
      ))}
      <Lantern x={335} y={851} />
      <Lantern x={428} y={888} />
    </svg>
  );
}
