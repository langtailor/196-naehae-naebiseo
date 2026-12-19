"use client";

import { useEffect, useState } from "react";
import android from "@/assets/office-android.webp";
import styles from "./office-life.module.css";

const sampleQuotes = [
  ["코스피", "2,681.42", "+0.84%"],
  ["S&P 500", "5,783.01", "−0.32%"],
  ["나스닥", "18,412.75", "+1.16%"],
] as const;

const messages = [
  ["내비서", "오늘 일정 정리했어요!"],
  ["랭킵", "새 모델을 테스트하고 있어요."],
  ["랭쿡", "개발실로 부품을 보냈어요!"],
  ["랭컷", "영상 렌더링 87% 완료!"],
  ["랭폴더", "회의록을 자료실에 정리했어요."],
  ["랭테일러", "시제품을 같이 확인해 볼까요?"],
];

const seoulClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul", dateStyle: "short", timeStyle: "medium",
});

function officeTime(now: Date) {
  const [date, time] = seoulClock.format(now).split(" ");
  const previous = new Date(date + "T00:00:00Z");
  const day = previous.getUTCDay();
  // Demo calendar skips weekends only. Real quotes need each exchange's trading date.
  previous.setUTCDate(previous.getUTCDate() - (day === 1 ? 3 : day === 0 ? 2 : 1));
  return {
    date: date.replaceAll("-", ".") + " (" + "일월화수목금토"[day] + ")",
    time,
    close: previous.toISOString().slice(5, 10).replace("-", "/"),
  };
}

export function OfficeBoard() {
  const [clock, setClock] = useState<ReturnType<typeof officeTime>>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    function tick() { setClock(officeTime(new Date())); }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % messages.length), 6500);
    return () => clearInterval(timer);
  }, [paused]);

  const [speaker, message] = messages[index];
  return (
    <aside className={styles.board} aria-label="사무실 소식" data-paused={paused}>
      <div className={styles.chat}>
        <div className={styles.bubble}>
          <strong><i />{speaker}</strong>
          <p key={message}>{message}</p>
        </div>
        <button type="button" className={styles.toggle} onClick={() => setPaused(!paused)}>
          {paused ? "▶ 움직임 재생" : "Ⅱ 움직임 멈춤"}
        </button>
      </div>
      <div className={styles.ticker}>
        <div className={styles.clock} aria-label="서울 시간">
          <span>{clock?.date ?? "----.--.--"}</span>
          <time>{clock?.time ?? "--:--:--"}</time>
        </div>
        <div className={styles.bubble}>
          <div className={styles.heading}>
            <strong><i />랭퀀트</strong>
            <span>{clock?.close ?? "--/--"} 종가 · 예시</span>
          </div>
          <dl>
            {sampleQuotes.map(([name, value, change]) => (
              <div key={name} className={styles.quote}>
                <dt>{name}</dt><dd>{value}</dd>
                <dd className={change.startsWith("+") ? styles.rise : styles.fall}>{change}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </aside>
  );
}

// All routes use the same 1670 × 942 coordinates as the room hit areas.
export function OfficeMotion() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1670 942" className={styles.motion}>
      <circle className={styles.signal} cx="558" cy="207" r="6" fill="#fff6bc" />
      <g className={styles.walker}>
        <ellipse rx="22" ry="6" fill="#141227" opacity=".4" />
        <g className={styles.turn}>
          <g className={styles.step}>
            <svg x="-16" y="-118" width="32" height="70" overflow="hidden">
              <image href={android.src} width="32" height="118" />
            </svg>
            <svg x="-16" y="-48" width="32" height="48" viewBox="0 70 32 48" overflow="hidden">
              <image className={styles.legs} href={android.src} width="32" height="118" />
            </svg>
          </g>
        </g>
      </g>
      <g className={styles.courier}>
        <ellipse rx="32" ry="8" fill="#421d16" opacity=".25" />
        <g shapeRendering="crispEdges" transform="translate(-30 -55) scale(2.5)">
          <path fill="#232539" d="M4 14h16v8h-4v-2H8v2H4z"/>
          <path fill="#52617d" d="M5 19h2v2H5zm12 0h2v2h-2z"/>
          <path fill="#282135" d="M5 1h14v6h2v2h2v8h-2v2H3v-2H1V9h2V7h2z"/>
          <path fill="#da873f" d="M6 2h12v6H6z"/>
          <path fill="#ffd783" d="M6 2h12v2H6zm5 2h3v3h-3z"/>
          <path fill="#5b92a1" d="M4 8h16v2h2v6h-2v2H4v-2H2v-6h2z"/>
          <path fill="#e2fcfa" d="M4 8h16v2h1v5H3v-5h1z"/>
          <path fill="#162839" d="M6 10h12v1h1v4H5v-4h1z"/>
          <path fill="#56ffe0" d="M8 11h2v3H8zm6 0h2v3h-2z"/>
        </g>
      </g>
    </svg>
  );
}
