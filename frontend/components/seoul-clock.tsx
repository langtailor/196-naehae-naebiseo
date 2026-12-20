"use client";

import { useEffect, useState } from "react";

const seoulClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul", dateStyle: "short", timeStyle: "medium",
});

function seoulTime(now: Date) {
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

export function useSeoulClock() {
  const [clock, setClock] = useState<ReturnType<typeof seoulTime>>();

  useEffect(() => {
    function tick() { setClock(seoulTime(new Date())); }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return clock;
}

export function SeoulClock() {
  const clock = useSeoulClock();
  return (
    <time aria-label="서울 시간" className="inline-flex items-center gap-2.5 rounded-[5px] border-2 border-[#101010] bg-[#262626] px-2.5 py-1 font-mono font-bold tabular-nums shadow-[inset_0_-2px_0_#484848,0_2px_0_#a3a3a3,0_4px_0_#171717]">
      <span className="text-xs text-[#ddd]">{clock?.date ?? "----.--.-- (-)"}</span>
      <span className="text-lg leading-6 tracking-wide text-white">{clock?.time ?? "--:--:--"}</span>
    </time>
  );
}
