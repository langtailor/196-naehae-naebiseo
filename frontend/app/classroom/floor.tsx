import { useRef, useState } from "react";
import { OfficeAvatar } from "@/components/office-avatar";
import styles from "./floor.module.css";

export type Member = {
  id: string;
  name: string;
  role: string;
  team: number | null;
  avatar: string;
  status: "offline" | "online" | "meeting" | "away";
  place: string;
  configured?: boolean;
  project?: string;
  github?: string;
};
export const labels = {
  online: "접속",
  offline: "미접속",
  meeting: "회의 중",
  away: "자리 비움",
};
export const colors = {
  online: "#09a974",
  offline: "#93999f",
  meeting: "#3479ee",
  away: "#e8a518",
};
const rooms = [
  [1, 4, 4, 4, "#c9dcb3"],
  [2, 4, 68, 4, "#bedbec"],
  [3, 5, 4, 43, "#f5d39f"],
  [4, 4, 68, 43, "#d9c6eb"],
] as const;
const seats = [
  [28, 36],
  [69, 36],
  [28, 78],
  [69, 78],
];
const five = [
  [17, 36],
  [50, 36],
  [83, 36],
  [30, 78],
  [69, 78],
];

function desks() {
  return rooms.flatMap(([team, count, x, y]) =>
    (count === 5 ? five : seats).map(([dx, dy], index) => ({
      team,
      index,
      x: x + dx * 0.28,
      y: y + dy * 0.37,
    })),
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#5b4439" d="M-6 1h12v8H4v2h-8V9h-2z" />
      <path fill="#fbdfb4" d="M-5 1h9v7H2v2h-5V8h-2z" />
      <path fill="#385435" d="M-9-7h5v-5h6v3h6v7H5v5H-6v-5h-3z" />
      <path fill="#639a47" d="M-8-6h5v-5h4v6h3v-3h3v5H2v4h-6v-4h-4z" />
      <path fill="#b8d56c" d="M-6-6h3v2h-3zm4-4h2v5h-2zm5 4h3v2H3z" />
    </g>
  );
}

function FloorArt() {
  return (
    <svg
      className={styles.art}
      aria-hidden
      viewBox="0 0 640 360"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern id="wood" width="64" height="16" patternUnits="userSpaceOnUse">
          <rect width="64" height="16" fill="#edbd83" />
          <path d="M0 0h64M0 8h64M14 0v8m33 0v8" stroke="#d9a570" />
          <path d="M2 2h10m8 3h18m4 7h16M4 10h23" stroke="#f6ce94" />
        </pattern>
        <pattern id="tile" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 12V0h12" stroke="#fff" opacity=".34" fill="none" />
        </pattern>
        <g id="window">
          <rect width="36" height="14" fill="#805b49" />
          <rect x="1" y="1" width="34" height="11" fill="#81cada" />
          <path d="M2 11l9-10h7L9 11zm20 0 9-10h3l-9 10z" fill="#cfedec" />
          <path d="M17 1h2v11h-2zM-1 12h38v2H-1z" fill="#fff2cf" />
        </g>
        <g id="shelf">
          <rect width="18" height="35" fill="#694733" />
          {[2, 12, 22].map((y) => (
            <g key={y} transform={`translate(2 ${y})`}>
              <path d="M0 0h14v8H0z" fill="#47333b" />
              <path d="M1 2h3v6H1zm8-1h2v7H9z" fill="#e1a54b" />
              <path d="M5 0h3v8H5zm7 3h2v5h-2z" fill="#80b6ad" />
              <path d="M-1 8h16v2H-1z" fill="#cd8653" />
            </g>
          ))}
        </g>
        <g id="couch">
          <path fill="#624838" d="M0 0h58v21H0z" />
          <path fill="#426577" d="M1 1h56v17H1z" />
          <path fill="#769da6" d="M2 2h54v5H2zM6 9h22v6H6zm24 0h21v6H30z" />
          <path fill="#f5d29d" d="M8 4h7v7H8zm35 0h7v7h-7z" />
        </g>
      </defs>
      <rect width="640" height="360" fill="#865d48" rx="6" />
      <rect x="2" y="2" width="636" height="352" fill="#ffe5bb" rx="5" />
      <rect x="8" y="8" width="624" height="340" fill="url(#wood)" />
      {rooms.map(([n, , x, y, c]) => (
        <g key={n} transform={`translate(${x * 6.4 - 9} ${y * 3.6 - 4})`}>
          <rect width="198" height="135" fill="#ad7656" />
          <rect width="198" height="130" fill="#fff1d4" />
          <rect x="4" y="5" width="190" height="121" fill={c} />
          <rect x="4" y="5" width="190" height="121" fill="url(#tile)" />
          <path d="M4 5h190v8H4z" fill="#7a503d" opacity=".17" />
          <use href="#window" x="142" y="1" />
          <use href="#window" x="21" y="1" />
          <use href="#shelf" x={x === 4 ? 4 : 176} y="68" />
          <Plant x={x === 4 ? 15 : 183} y={n === 3 ? 105 : 30} />
          <rect
            x={x === 4 ? 193 : 0}
            y="57"
            width="6"
            height="30"
            fill="#edbd83"
          />
        </g>
      ))}
      <rect x="235" y="12" width="170" height="84" fill="#875e43" />
      <rect x="235" y="10" width="170" height="82" fill="#fff0cf" />
      <rect x="239" y="15" width="162" height="73" fill="#78a497" />
      <path fill="#20574e" d="M265 14h110v18H265z" />
      <use href="#shelf" x="240" y="12" />
      <use href="#shelf" x="382" y="12" />
      <Plant x={254} y={72} />
      <Plant x={385} y={72} />
      <rect x="237" y="112" width="166" height="162" rx="16" fill="#73556d" />
      <rect
        x="240"
        y="115"
        width="160"
        height="156"
        rx="14"
        fill="#b195b4"
        stroke="#f6d699"
        strokeWidth="2"
      />
      <rect x="248" y="123" width="144" height="140" rx="9" fill="#a481a6" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={310 + 54 * Math.sin((i * Math.PI) / 4)}
          y={191 + 45 * Math.cos((i * Math.PI) / 4)}
          width="20"
          height="18"
          rx="4"
          fill="#523c5e"
          stroke="#765184"
          strokeWidth="3"
        />
      ))}
      <ellipse cx="320" cy="204" rx="49" ry="40" fill="#875434" />
      <ellipse
        cx="320"
        cy="199"
        rx="49"
        ry="40"
        fill="#ffe6bb"
        stroke="#aa7850"
        strokeWidth="2"
      />
      <Plant x={320} y={196} />
      <use href="#couch" x="54" y="311" />
      <use href="#couch" x="528" y="311" />
      {[30, 135, 505, 609].map((x) => (
        <Plant key={x} x={x} y={318} />
      ))}
      <path d="M282 348h76v11h-76z" fill="#674d47" />
      <path d="M287 348h66v7h-66z" fill="#b48a63" />
    </svg>
  );
}

function Desk() {
  return (
    <svg
      className={styles.desk}
      viewBox="0 0 50 24"
      aria-hidden
      shapeRendering="crispEdges"
    >
      <path d="M0 5h50v16h-3v3h-5v-3H8v3H3v-3H0z" fill="#60433b" />
      <path d="M1 6h48v13H1z" fill="#b77043" />
      <path d="M1 6h48v10H1z" fill="#f8bd78" />
      <path d="M3 7h44M3 15h44" stroke="#ffe3a9" />
      <path d="M6 0h15v11H6zm5 11h5v2h-5z" fill="#283847" />
      <path d="M7 1h13v8H7z" fill="#44748b" />
      <path d="M8 3h6m-6 2h9m-9 2h4" stroke="#97e0d9" />
      <path d="M37 9h5v5h-5z" fill="#fff4cb" />
    </svg>
  );
}

export function Floor({
  members,
  self,
  admin,
  onPerson,
  onRoom,
}: {
  members: Member[];
  self: string;
  admin: boolean;
  onPerson: (m: Member) => void;
  onRoom: (target: string) => void;
}) {
  const [overview, setOverview] = useState(true);
  const scroll = useRef<HTMLDivElement>(null);
  function focusSeat() {
    setOverview(false);
    requestAnimationFrame(() => {
      const container = scroll.current;
      const person =
        container?.querySelector<HTMLElement>('[data-self="true"]');
      if (container && person)
        container.scrollLeft = person.offsetLeft - container.clientWidth / 2;
    });
  }
  const mine = members.find((m) => m.id === self);
  const stations = [...desks(), { team: null, index: 0, x: 50, y: 17 }];
  const group = (team: number | null) => members.filter((m) => m.team === team);
  return (
    <>
      <div className="mb-2 flex gap-2 text-sm min-[772px]:hidden">
        <button
          className="rounded-lg border px-3 py-2"
          aria-pressed={overview}
          onClick={() => setOverview(true)}
        >
          전체 보기
        </button>
        <button
          className="rounded-lg border px-3 py-2"
          aria-pressed={!overview}
          onClick={focusSeat}
        >
          내 위치 확대
        </button>
        {!overview && (
          <span className="self-center text-xs text-muted-foreground">
            좌우로 이동하세요
          </span>
        )}
      </div>
      <div ref={scroll} className={styles.scroll}>
        <div data-overview={overview} className={styles.floor}>
          <FloorArt />
          {rooms.map(([n, , x, y]) => (
            <button
              key={n}
              className={styles.sign}
              style={{ left: x + 14 + "%", top: y + 4 + "%" }}
              disabled={!admin && mine?.team !== n}
              onClick={() => onRoom("team:" + n)}
            >
              {n}팀 프로젝트실
            </button>
          ))}
          <button
            className={styles.sign}
            style={{ left: "50%", top: "6.5%" }}
            disabled={!admin}
            onClick={() => onRoom("teacher")}
          >
            Taylor 강사석
          </button>
          <button
            className={styles.sign}
            style={{ left: "50%", top: "36%" }}
            onClick={() => onRoom("meeting")}
          >
            중앙 회의실
          </button>
          <button
            className={styles.sign}
            style={{ left: "50%", top: "89%" }}
            onClick={() => onRoom("lobby")}
          >
            공용 로비
          </button>
          {stations.map(({ team, index, x, y }) => {
            const member = group(team)[index];
            return (
              <button
                key={team + "-" + index}
                className={styles.station}
                style={{ left: x + "%", top: y + "%" }}
                aria-label={member ? member.name + " 책상" : "빈 책상"}
                disabled={!member}
                onClick={() => member && onPerson(member)}
              >
                <Desk />
              </button>
            );
          })}
          {members.map((m, i) => {
            const seat = stations.find(
              (s) => s.team === m.team && s.index === group(m.team).indexOf(m),
            );
            if (!seat) return null;
            let x = seat.x + 1.1,
              y = seat.y;
            const guests = members.filter((v) => v.place === m.place);
            const j = guests.indexOf(m);
            if (m.place === "meeting") {
              x = 41 + (j % 4) * 6;
              y = 44 + Math.floor(j / 4) * 9;
            } else if (m.place === "lobby") {
              const col = j % 9;
              x = 18 + col * 6.5 + (col >= 5 ? 12 : 0);
              y = 85 + Math.floor(j / 9) * 9;
            } else if (!m.team && m.place.startsWith("team:")) {
              x = m.place === "team:1" || m.place === "team:3" ? 33 : 67;
              y = Number(m.place.slice(-1)) < 3 ? 24 : 63;
            }
            const seed =
              Array.from(m.avatar).reduce(
                (v, c) => (v * 31 + c.charCodeAt(0)) | 0,
                0,
              ) >>> 0;
            return (
              <button
                key={m.id}
                className={styles.person}
                data-self={self === m.id}
                data-offline={m.status === "offline"}
                data-group={m.place === "meeting" || m.place === "lobby"}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => onPerson(m)}
                aria-label={m.name + " · " + labels[m.status]}
              >
                <OfficeAvatar
                  hair={["#624338", "#23253b", "#a64b29", "#594369"][seed % 4]}
                  shirt={`hsl(${(i * 137 + seed * 7) % 360} 55% 51%)`}
                  flip={x > 50}
                  style={
                    (["short", "cap", "bob", "bun"] as const)[(seed >> 2) & 3]
                  }
                  accessory={
                    ([undefined, "glasses", "headset", "tie"] as const)[
                      (seed >> 4) & 3
                    ]
                  }
                />
                <span>
                  <i style={{ backgroundColor: colors[m.status] }} />
                  {m.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
