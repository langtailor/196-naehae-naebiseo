type AvatarProps = {
  hair: string;
  shirt: string;
  style: "short" | "bob" | "bun" | "cap" | "senior";
  accessory?: "glasses" | "camera" | "headset" | "mail" | "apron" | "tie" | "notebook" | "blueprint" | "phone" | "gamepad" | "shield";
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
        {style === "senior" && <>
          <path fill="#fff9ed" d="M6 4h8v1h2v1H9v1H6v2H5V6h1z" />
          <path fill="#ffdaa8" d="M8 8h2V7h5v1h1v1H8z" />
          <path fill={hair} d="M6 12h2v1h2v1h4v-1h2v2h-2v1H9v-1H7v-1H6z" />
          <path fill="#fff9ed" d="M10 13h4v1h-4zm0 2h4v1h-4z" />
          <path fill="#694335" d="M11 14h2v1h-2z" />
        </>}
        {(accessory === "glasses" || style === "senior") && <path fill="none" stroke="#262238" d="M5 10h3m0-1h4v3H8zm4 1h2m0-1h3v3h-3z" />}
        {accessory === "headset" && <path stroke="#302a42" fill="#61d5ef" d="M3 12V6h1V4h2V3h8v1H7v1H5v7zm0-3h3v5H3z" />}
        {accessory === "camera" && <>
          <path fill="#21202c" d="M8 18h8v5H8zm2-1h3v1h-3z" />
          <circle cx="12" cy="20.5" r="1.6" fill="#578bb2" stroke="#ddd" />
        </>}
        {accessory === "shield" && <>
          <path fill="#f5c461" stroke="#211e36" d="M7 17h3v-1h4v1h3v5h-1v1h-2v1h-4v-1H8v-1H7z" />
          <path fill="#165577" d="M8 18h3v-1h2v1h3v3h-1v1h-2v1h-2v-1H9v-1H8z" />
          <path fill="#fff" d="M10 19h1v1h2v-1h1v1h-1v1h-2v-1h-1z" />
        </>}
        {accessory === "phone" && <>
          <path fill="#22243d" d="M12 14h6v9h-6z" />
          <path fill="#83edff" d="M13 15h4v6h-4z" />
          <path fill="#176d79" d="M13 19h1v1h-1zm1-1h1v1h-1zm1-1h2v1h-2z" />
          <path fill="#ffca92" d="M11 20h2v2h-2zm6-1h2v2h-2z" />
        </>}
        {accessory === "gamepad" && <>
          <path fill="#f3efff" stroke="#241935" d="M6 18h10v1h1v4h-3v-1H8v1H5v-4h1z" />
          <path fill="#29243a" d="M7 20h3v1H7zm1-1h1v3H8z" />
          <path fill="#e13356" d="M14 19h2v1h-2z" />
          <path fill="#146aa6" d="M12 20h2v1h-2z" />
        </>}
        {accessory === "blueprint" && <>
          <path fill="#174878" stroke="#231e30" d="M5 16h13v8H5z" />
          <path fill="#99eeff" d="M10 17h3v2h-1v1h4v1H7v-1h4v-1h-1zM7 21h3v2H7zm6 0h3v2h-3z" />
          <path fill="#ffca92" d="M4 20h2v2H4zm13 0h2v2h-2z" />
        </>}
        {accessory === "notebook" && (
          <g transform="translate(20 0) scale(-1 1)">
            <path fill="#fff6da" stroke="#252035" d="M4 16h10v8H4z" />
            <path fill="#127053" d="M5 16h1v8H5zm2 2h1v1h1v1h1v-1h1v-1h1v4h-1v-2h-1v1H9v-1H8v2H7z" />
            <path fill="#ffca92" d="M3 20h2v2H3zm10 0h2v2h-2z" />
          </g>
        )}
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

// Same pixel scale as OfficeAvatar, seated with the keyboard to the right.
export function DeveloperAvatar() {
  return (
    <svg aria-hidden viewBox="0 0 26 28" shapeRendering="crispEdges"
      className="absolute bottom-[0.6cqw] left-1/2 h-[5cqw] w-auto -translate-x-1/2 drop-shadow-sm">
      <ellipse cx="12" cy="26" rx="10" ry="1.5" fill="#140d22" opacity=".45" />
      <path fill="#171425" d="M6 3h9v1h2v2h2v6h-2v3h4v-2h4v4h-2v2h-4v4h2v2H6v-6H3v-5h2v-2H3V6h1V5h2z" />
      <path fill="#533639" d="M6 4h9v1h2v2h1v2h-3v2h-3v2H6v-2H4V7h2z" />
      <path fill="#96605a" d="M6 6h2V5h4v1H9v1H6zm8 0h2v1h-2z" />
      <path fill="#ffce9d" d="M16 9h1v3h-1v2h-3v-2h-1v-2h2v1h2zm6 5h2v2h-2z" />
      <path fill="#343860" d="M6 13h6v1h3v1h2v2h3v-2h2v3h-2v1h-5v-2H5v-2h1z" />
      <path fill="#686c9e" d="M7 14h5v1H7zm6 1h2v1h-2zm4 1h2v1h-2z" />
      <path fill="#25253e" d="M14 20h4v3h-2v-1h-2z" />
      <path fill="#b7c2ce" d="M17 23h3v1h-3z" />
      <path fill="#141322" d="M4 16h10v1h1v5h-2v1h-2v2h4v2h-2v-1H7v1H5v-2h4v-2H5v-1H3v-5h1z" />
      <path fill="#677088" d="M5 17h8v1h1v3h-2v1H6v-1H4v-3h1z" />
      <path fill="#afb9c9" d="M5 17h7v1H5zm4 6h1v2H9z" />
    </svg>
  );
}
