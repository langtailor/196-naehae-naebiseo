"use client";

import type { ReactNode } from "react";

function centerOffice(element: HTMLDivElement | null) {
  if (element) element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
}

export function OfficeViewport({ children }: { children: ReactNode }) {
  return (
    <>
      <div ref={centerOffice} className="overflow-x-auto pt-14 min-[900px]:pt-0" tabIndex={0} aria-label="사무실 지도">
        {children}
      </div>
      <p className="pb-3 text-center text-xs text-white/75 min-[872px]:hidden">좌우로 밀어 사무실을 둘러보세요</p>
    </>
  );
}
