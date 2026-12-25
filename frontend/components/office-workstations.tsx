import lab from "@/assets/product-lab.webp";

function CodeScreen() {
  return (
    <g fill="none" strokeWidth="3">
      <path stroke="#e39b70" d="M5 6h16m-11 6h9m-9 12h12" />
      <path stroke="#81dbca" d="M24 6h11m-13 6h21m-28 6h12m-3 6h15M5 30h10" />
      <path stroke="#ded4a1" d="M30 18h16M18 30h11" />
    </g>
  );
}

export function DeveloperStudy() {
  return (
    <g shapeRendering="crispEdges" transform="translate(766 125)">
      {[0, 60].map(x => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill="#493331" stroke="#281f23" strokeWidth="2" d="M22 40h12v10h9v4H13v-4h9Z" />
          <rect width="56" height="43" rx="3" fill="#353544" stroke="#221b23" strokeWidth="3" />
          <path fill="#172938" d="M3 3h50v34H3z" />
          <path fill="#ccb182" d="M23 39h10v2H23z" />
          {x === 0 ? <g transform="translate(3 3)"><CodeScreen /></g> : (
            <g>
              {[6, 16, 26].map(y => (
                <g key={y} transform={`translate(6 ${y})`}>
                  <rect width="13" height="8" rx="2" fill="#d64937" />
                  <path fill="#fff4d5" d="M5 1v6l5-3Z" />
                  <path stroke="#ebd3a0" strokeWidth="2" d="M16 2h26" />
                  <path stroke="#729a9a" strokeWidth="2" d="M16 6h17" />
                </g>
              ))}
            </g>
          )}
        </g>
      ))}
      <path fill="#43302b" stroke="#251d1d" strokeWidth="2" d="M34 60h49l3 10H31Z" />
      <path stroke="#d6b583" strokeDasharray="4 1" strokeWidth="2" d="M35 63h46M34 67h48" />
      <g transform="translate(24 59)" stroke="#613120" strokeWidth="2">
        <path fill="#fff3cb" d="M0 3h11v3H9v4H4V8M-6 0H6v10H-6Z" />
        <ellipse rx="6" ry="3" fill="#613120" stroke="#fff3cb" />
      </g>
    </g>
  );
}

// 기존 개발 장비의 랙 부분만 잘라 왼쪽 받침으로 사용한다.
function ServerRack() {
  return (
    <svg x="207" y="224" width="67" height="45" viewBox="16 34 66 44">
      <image href={lab.src} width={lab.width} height={lab.height} />
    </svg>
  );
}

export function BrainWorkstation() {
  return (
    <g transform="translate(480 560)" shapeRendering="crispEdges">
      <defs>
        <linearGradient id="brain-walnut" x2="0" y2="1">
          <stop stopColor="#e9ac6e" /><stop offset="1" stopColor="#a6542c" />
        </linearGradient>
        <radialGradient id="brain-screen">
          <stop stopColor="#156062" /><stop offset="1" stopColor="#102732" />
        </radialGradient>
      </defs>
      <path fill="#202c43" stroke="#432819" strokeWidth="4" d="M188 187H521L557 289 475 331H234L152 289Z" />
      <path fill="#293850" stroke="#c39052" strokeWidth="3" d="M194 194H515L548 286 473 324H236L162 286Z" />
      <path fill="none" stroke="#e3be82" strokeWidth="1.5" d="M199 199H510L542 283 471 319H238L168 283Z" />
      <ellipse fill="#101925" opacity=".58" cx="355" cy="267" rx="157" ry="17" />
      {/* 월넛 상판과 수납장 */}
      <g stroke="#411f16" strokeWidth="4" strokeLinejoin="round">
        <path fill="#74381f" d="M203 211H505V271H431V244H279V271H203Z" />
        <path fill="#8c4222" d="M197 211H511V222H197Z" />
        <path fill="url(#brain-walnut)" d="M218 181H491L511 212H197Z" />
      </g>
      <path stroke="#ffc681" strokeWidth="2" d="M199 212H509M206 267h69M435 267h65" />
      <ServerRack />
      <g stroke="#44251b" strokeWidth="2">
        <path fill="#b06632" d="M435 225h66v41h-66z" />
        <path fill="#482a21" d="M439 228h58v34h-58z" />
        {["#437777", "#bf6c43", "#c8a461", "#5d8295", "#ae5843", "#47736a"].map((color,i) => (
          <g key={i} transform={`translate(${441+i*9} ${231+i%3*3})`}>
            <rect width="9" height={30-i%3*3} fill={color} />
            <path stroke="#f8d696" d="M2 6h5M2 10h5" />
          </g>
        ))}
      </g>
      {/* 중앙 디스플레이 */}
      <path fill="#38303a" stroke="#211920" strokeWidth="3" d="M342 168h25v25h16v6h-58v-6h17z" />
      <rect x="281" y="133" width="148" height="61" rx="5" fill="#293139" stroke="#351f19" strokeWidth="5" />
      <rect x="286" y="137" width="138" height="52" rx="2" fill="url(#brain-screen)" stroke="#b28252" strokeWidth="2" />
      {[1,-1].map(side => (
        <g key={side} transform={`translate(355 163) scale(${side} 1)`} stroke="#67dfcf" strokeWidth="2.5" fill="none">
          <path fill="#17656b" d="M3-17Q8-25 15-18Q22-18 23-11Q33-7 27 3Q30 12 21 13Q17 22 10 18Q3 24 3 14Z" />
          <path d="M14-18v9l-5 4m14-6-5 5v6l-6 6v5M3 4h7m11 9v-6h-5M18 0h8M10 18l4-4" />
          <path strokeWidth="1.5" d="M32 0h6l5-8 5 15 4-7h11M33 8h6m-6-16h5" />
        </g>
      ))}
      {[false,true].map(right => (
        <g key={String(right)} transform={right ? "translate(432 139) skewY(10)" : "translate(207 152) skewY(-10)"}>
          <rect width="72" height="49" rx="3" fill="#353640" stroke="#251c20" strokeWidth="4" />
          <rect x="4" y="4" width="64" height="40" fill="#112934" />
          {right ? <g transform="translate(7 6) scale(1.16 1)"><CodeScreen /></g> : (
            <g stroke="#479098" strokeWidth="2" fill="#9ef8e5">
              <path fill="none" d="M10 31 23 13 39 26 53 10 61 34 39 26 10 31M23 13 53 10" />
              {[[10,31],[23,13],[39,26],[53,10],[61,34]].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="4" />)}
            </g>
          )}
        </g>
      ))}
      <path fill="#272733" stroke="#402117" strokeWidth="2" d="M316 200h76l5 10h-86z" />
      <path stroke="#77bdb3" strokeDasharray="5 2" strokeWidth="2" d="M319 203h72m-75 4h77" />
      <rect x="406" y="201" width="11" height="8" rx="4" fill="#262634" />
    </g>
  );
}
