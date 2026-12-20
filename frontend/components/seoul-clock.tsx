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

export function useSeoulClock(precision: "second" | "minute" = "second") {
  const [clock, setClock] = useState<ReturnType<typeof seoulTime>>();

  useEffect(() => {
    const interval = precision === "minute" ? 60_000 : 1000;
    let timer: number;
    function tick() {
      const now = new Date();
      setClock(seoulTime(now));
      timer = window.setTimeout(tick, interval - (now.getTime() % interval));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [precision]);

  return clock;
}

export function SeoulClock() {
  const clock = useSeoulClock("minute");
  return (
    <time
      aria-label="서울 시간"
      className="whitespace-nowrap font-mono text-[13px] font-normal tabular-nums text-[#555B61] hidden min-[801px]:block dark:text-[#A3A3A3]"
    >
      {clock ? `${clock.date.slice(5)} ${clock.time.slice(0, 5)}` : "--.-- (-) --:--"}
    </time>
  );
}
