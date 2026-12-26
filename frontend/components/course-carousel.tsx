"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, CalendarDays, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { courses, langtailorUrl } from "@/lib/activities";

export function CourseCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (paused || hovered) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!motion.matches && document.visibilityState === "visible") setIndex(value => (value + 1) % courses.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, hovered]);

  function show(next: number) {
    setPaused(true);
    setIndex((next + courses.length) % courses.length);
  }

  const { title, provider, period, current, description, path, poster, posterColor } = courses[index];

  return (
    <section
      aria-label="강의 과정"
      aria-roledescription="캐러셀"
      className="mt-8"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={event => { if (!event.target.closest("[data-rotation-control]")) setPaused(true); }}
    >
      <div aria-live={paused || hovered ? "polite" : "off"} aria-atomic="true">
        <article aria-roledescription="슬라이드" aria-label={`${index + 1} / ${courses.length}`} className="grid overflow-hidden rounded-2xl border bg-card md:min-h-[340px] md:grid-cols-[9fr_11fr]">
          <div className="flex h-[210px] items-center md:h-auto" style={{ background: posterColor }}>
            <Image key={poster.src} src={poster.src} alt={poster.alt} width={poster.width} height={poster.height} unoptimized className="max-h-full w-full object-contain" />
          </div>
          <div className="flex min-h-[340px] min-w-0 flex-col items-start justify-center p-6 md:min-h-0 md:px-9">
            <span className="rounded bg-foreground/8 px-2 py-1 text-[11px] font-semibold">{current ? "현재 진행 과정" : "지난 과정"}</span>
            <h2 className="mt-4 text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
            <p className="mt-2 text-[13px] text-muted-foreground">{provider}</p>
            <p className="mt-4 flex items-center gap-2 text-[13px] text-muted-foreground tabular-nums"><CalendarDays aria-hidden className="size-4" />{period}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
            <Button asChild size="lg" className="mt-5">
              <a href={langtailorUrl + path} target="_blank" rel="noopener noreferrer">
                {current ? "현재 과정 · 강의 보기" : "지난 과정 · 강의 기록 보기"} <ArrowRight aria-hidden />
              </a>
            </Button>
          </div>
        </article>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="mr-auto flex">
          {courses.map((course, i) => (
            <button key={course.path} type="button" aria-label={`${i + 1}번 과정: ${course.title}`} aria-pressed={i === index} onClick={() => show(i)}
              className="grid size-8 cursor-pointer place-items-center rounded focus-visible:outline-2 focus-visible:outline-ring">
              <span className={`h-[7px] rounded-full ${i === index ? "w-5 bg-primary" : "w-[7px] bg-foreground/25"}`} />
            </button>
          ))}
        </div>
        <span className="mr-1 text-xs text-muted-foreground tabular-nums">{index + 1} / {courses.length}</span>
        <Button variant="outline" size="icon" className="rounded-full" aria-label="이전 과정" onClick={() => show(index - 1)}><ArrowLeft aria-hidden /></Button>
        <Button variant="outline" size="icon" className="rounded-full" data-rotation-control aria-label={paused ? "자동 넘김 시작" : "자동 넘김 멈춤"} onClick={() => setPaused(value => !value)}>
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </Button>
        <Button variant="outline" size="icon" className="rounded-full" aria-label="다음 과정" onClick={() => show(index + 1)}><ArrowRight aria-hidden /></Button>
      </div>
    </section>
  );
}
