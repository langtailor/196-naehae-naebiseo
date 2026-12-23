"use client";

import Image from "next/image";
import { aiChatTools, aiExtensions } from "@/lib/ai-tools";
import { devTools, infraTools } from "@/lib/dev-tools";
import styles from "./office-life.module.css";
import type { ReactNode } from "react";
import { LangCookNotice, LangCutNotice, OfficeBoard } from "./office-life";

const shortcuts = [
  ["개발 도구", devTools],
  ["AI 도구", aiChatTools],
  ["인프라", infraTools],
  ["AI 확장", aiExtensions],
] as const;

function OfficeShortcuts() {
  return (
    <nav aria-label="사무실 도구 바로가기" className={styles.shortcuts}>
      {shortcuts.map(([title, links]) => (
        <section key={title} className={styles.bubble}>
          <h2><i aria-hidden />{title}</h2>
          {links.map(([name, href, icon]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer">
              <Image src={`/footer/${icon}`} width={20} height={20} unoptimized alt="" />
              {name}
            </a>
          ))}
        </section>
      ))}
    </nav>
  );
}

function centerOffice(element: HTMLDivElement | null) {
  if (element) element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
}

export function OfficeViewport({ children, demo }: { children: ReactNode; demo: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-2xl text-muted-foreground">
      {demo && <OfficeBoard />}
      <div ref={centerOffice}
        className={`overflow-x-auto px-6 pt-8 pb-10 lg:px-10 ${demo ? "" : "lg:pt-3 lg:pb-5"}`}
        tabIndex={0} aria-label="사무실 지도">
        {children}
      </div>
      <p className="pb-3 text-center text-xs min-[920px]:hidden">좌우로 밀어 사무실을 둘러보세요</p>
      {!demo && <OfficeShortcuts />}
      {demo && <LangCookNotice />}
      {demo && <LangCutNotice />}
    </div>
  );
}
