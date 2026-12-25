import office from "@/assets/agent-office.webp";

function Student({ x, y, hair, shirt, bun = false }: {
  x: number; y: number; hair: string; shirt: string; bun?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(2.85)`} shapeRendering="crispEdges">
      <ellipse rx="10" ry="3" fill="#40311c" opacity=".3" />
      <path fill="#242032" d="M-8-3v-3h-2v-5h4v-4h12v9H3v4h-5v-2h-3v1Z" />
      <path fill="#424967" d="M-9-10h6v4h-5zm8 2h3v4h-3z" />
      <path fill={shirt} d="M-6-15H5v8H-5v-4h-4v-2h3Z" />
      <path fill="#ffcb98" d="M-10-14h2v3h-2zm2-5h5v5h-5z" />
      <path fill="#28202e" d="M-8-18v-5h2v-2h3v-1h7v1h2v2h2v8H6v2H-4v-2h-2v-3z" />
      <path fill={hair} d="M-7-19v-3h2v-2H4v1h2v2h1v5H4v2h-7v-2h-2v-3z" />
      <path fill="#fff" opacity=".25" d="M-5-21v-1h2v-1h4v1h-3v1Z" />
      {bun && <path stroke="#312135" fill={hair} d="M0-25v-3h2v-1h4v1h1v4H2v-1Z" />}
      <path fill="#613823" d="M-5-10H8v10H6v-4h-9v4h-2Z" />
      <path fill="#c77a38" d="M-4-9H7v4H-4z" />
      <path fill="#ffcf80" d="M-4-9H7v1H-4z" />
    </g>
  );
}

export function ClassroomScene() {
  return (
    <>
      {/* 이동식 칠판이 있던 곳에 같은 방의 바닥 무늬와 벽 하단을 잇는다. */}
      <defs>
        <pattern id="classroom-floor" patternUnits="userSpaceOnUse" width="68" height="34">
          <image href={office.src} x="-174" y="-507" width={office.width} height={office.height} />
        </pattern>
      </defs>
      <path fill="url(#classroom-floor)" d="M259 459 332 411 385 421V490H259Z" />
      <path fill="#f8d9c2" d="M110 465 280 390V444L110 519Z" />
      <path fill="#914f2c" stroke="#583627" strokeWidth="2" d="M274 389 302 402V458L274 445Z" />
      <path fill="#b96532" d="M278 396 299 406V452L278 442Z" />
      <g transform="translate(302 402) skewY(-23)">
        <path fill="#764026" stroke="#563020" strokeWidth="2" d="M0 0H73V56H0Z" />
        <path fill="#bf713a" stroke="#efb269" strokeWidth="2" d="M5 6H34V50H5ZM39 6H68V50H39Z" />
        <path stroke="#ffe092" strokeWidth="4" d="M27 26v7m18-7v7" />
      </g>
      <path fill="#df9957" stroke="#754222" strokeWidth="2" d="M274 389 347 358 375 371 302 402Z" />
      <path stroke="#ffcb82" strokeWidth="2" d="M276 389 302 401 373 371" fill="none" />
      <g transform="translate(108 364) skewY(-24)">
        <rect width="174" height="118" rx="4" fill="#804426" stroke="#562e19" strokeWidth="3" />
        <rect x="4" y="4" width="166" height="110" fill="#112d40" stroke="#ebad61" strokeWidth="3" />
        <path fill="#fce8b8" d="M128 112h20v3h-20z" />
      </g>
      <Student x={371} y={499} hair="#403147" shirt="#35879a" />
      <Student x={307} y={529} hair="#813c2b" shirt="#e97255" bun />
      <Student x={250} y={554} hair="#51362c" shirt="#426ec1" />
    </>
  );
}
