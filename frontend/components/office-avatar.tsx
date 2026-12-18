type AvatarProps = {
  hair: string;
  shirt: string;
  style: "short" | "bob" | "bun" | "cap";
  accessory?: "glasses" | "camera" | "headset" | "mail" | "apron" | "tie";
  flip: boolean;
};

export function OfficeAvatar({ hair, shirt, style, accessory, flip }: AvatarProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 28" shapeRendering="crispEdges"
      className="h-[5cqw] w-auto drop-shadow-sm">
      <ellipse cx="10" cy="26" rx="8" ry="1.6" fill="#311c26" opacity=".32" />
      <g transform={flip ? "translate(20 0) scale(-1 1)" : undefined}>
        <path fill="#231e30" d="M6 16h9v2h2v5h-2v3h-4v-3H9v3H5v-3H4v-5h2z" />
        <path fill="#5d5b76" d="M7 21h7v3h-2v-2H9v2H7z" />
        <path fill={shirt} d="M7 16h7v2h2v3h-2v1H7v-2H5v-2h2z" />
        <path fill="#fff" opacity=".5" d="M7 17h2v1H7zm-2 1h1v2H5z" />
        <path fill="#ffc499" d="M5 20h2v2H5zm9 1h2v1h-2z" />
        <path fill="#231e30" d="M6 3h8v1h2v2h2v7h-1v2h-2v2H8v-1H5v-2H3V6h1V5h2z" />
        {style === "bob" && <path fill={hair} stroke="#231e30" d="M4 9h12v8h-2v-3H8v4H3z" />}
        {style === "bun" && <path fill={hair} stroke="#231e30" d="M4 1h5v1h1v4H3V2h1z" />}
        <path fill="#d88864" d="M5 11h12v3h-2v2H9v-1H6v-1H5z" />
        <path fill="#ffdaa8" d="M7 7h9v2h1v4h-1v1h-2v1H9v-1H7v-2H5v-1h2z" />
        <path fill={hair} d="M6 4h8v1h2v2h1v2h-3V8h-2V7h-1v2H9v1H7v3H6v-3H4V7h1V5h1z" />
        <path opacity=".24" fill="white" d="M6 6h2V5h4v1H9v1H6z" />
        <path fill="#251e30" d="M9 10h1v2H9zm6 0h1v2h-1z" />
        <path fill="#d7806d" d="M8 12h2v1H8zm4 1h2v1h-2z" />
        {style === "cap" && <>
          <path fill={shirt} stroke="#231e30" d="M4 8V5h2V4h2V3h6v1h2v2h1v2h2v1h-7V8z" />
          <path fill="white" d="M12 5h2v2h-2z" />
        </>}
        {accessory === "glasses" && <path fill="none" stroke="#262238" d="M5 10h3m0-1h4v3H8zm4 1h2m0-1h3v3h-3z" />}
        {accessory === "headset" && <path stroke="#302a42" fill="#61d5ef" d="M3 12V6h1V4h2V3h8v1H7v1H5v7zm0-3h3v5H3z" />}
        {accessory === "camera" && <>
          <path fill="#21202c" d="M8 18h8v5H8zm2-1h3v1h-3z" />
          <circle cx="12" cy="20.5" r="1.6" fill="#578bb2" stroke="#ddd" />
        </>}
        {accessory === "tie" && <path fill="#fff" d="M9 17h5l-2 5z" />}
        {accessory === "apron" && <path fill="#7a4536" d="M8 17h1v2h4v-2h1v6H8z" />}
        {accessory === "mail" && <>
          <path fill="#fffbed" stroke="#28243a" d="M8 18h9v6H8z" />
          <path fill="none" stroke="#d44b3a" d="m8 18 4 3 5-3" />
        </>}
      </g>
    </svg>
  );
}
