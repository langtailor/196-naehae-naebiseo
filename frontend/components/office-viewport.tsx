"use client";

import type { ReactNode } from "react";
import { LangCookNotice, LangCutNotice, OfficeBoard } from "./office-life";

function centerOffice(element: HTMLDivElement | null) {
  if (element) element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
}

export function OfficeViewport({ children, demo }: { children: ReactNode; demo: boolean }) {
  return (
    <div className="relative [anchor-name:--office-map] overflow-hidden rounded-2xl text-muted-foreground">
      {demo && <OfficeBoard />}
      <div ref={centerOffice}
        className={`overflow-x-auto px-6 pt-8 pb-10 lg:px-10 ${demo ? "" : "lg:pt-3 lg:pb-5"}`}
        tabIndex={0} aria-label="사무실 지도">
        {children}
      </div>
      <p className="pb-3 text-center text-xs min-[920px]:hidden">좌우로 밀어 사무실을 둘러보세요</p>
      {demo && <LangCookNotice />}
      {demo && <LangCutNotice />}
    </div>
  );
}
