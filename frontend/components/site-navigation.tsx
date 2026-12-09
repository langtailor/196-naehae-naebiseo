"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { House, Moon, Sun, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import sajuIcon from "@/assets/saju-icon.png";

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export function SiteNavigation() {
  const loggedIn = useAppStore((state) => state.loggedIn);
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => true,
  );
  const themeLabel = dark ? "라이트 모드로 전환" : "다크 모드로 전환";

  function toggleTheme() {
    const nextDark = !dark;
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("naebiseo-theme", nextDark ? "dark" : "light");
    } catch {
      // The selected theme still applies to the current page.
    }
  }

  return (
    <header className="bg-background pt-2 font-sans">
      <nav aria-label="상단 네비게이션" className="mr-4 ml-20 flex max-w-[70rem] flex-wrap items-center justify-between gap-y-2 md:mx-auto md:w-[70%]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-4">
          <Button asChild variant="ghost">
            <Link href="/" aria-label="내비서 홈">
              <House className="size-7" aria-hidden="true" /> 내비서
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/titanic" aria-label="타이타닉">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-7 shrink-0"
                aria-hidden="true"
              >
                <path d="M12 2v1.8" />
                <path d="M6.5 3.8c3 1 8 1 11 0-1 3-1 5.4 0 8-3-.7-8-.7-11 0 1-2.6 1-5 0-8Z" />
                <path d="M12 11.3v3.9" />
                <path d="M2 12.5h2c.5 1.8 3.8 2.8 8 2.8s7.5-1 8-2.8h2" />
                <path d="M4 12.5c0 5.5 3.3 9 8 9s8-3.5 8-9" />
                <circle cx="9" cy="18.2" r="0.9" fill="currentColor" stroke="none" />
                <circle cx="12" cy="18.2" r="0.9" fill="currentColor" stroke="none" />
                <circle cx="15" cy="18.2" r="0.9" fill="currentColor" stroke="none" />
              </svg>
              <span>타이타닉</span>
            </Link>
          </Button>
          <span className="inline-flex h-9 items-center gap-2 whitespace-nowrap px-4 text-sm font-medium">
            <Image src={sajuIcon} alt="" width={28} height={28} className="size-7 shrink-0 rounded-sm" />
            사주한입
          </span>
        </div>
        <div className="flex items-center gap-4">
          <UserRound className="size-7" aria-hidden="true" />
          {loggedIn ? (
            <Button variant="outline" onClick={() => setLoggedIn(false)}>로그아웃</Button>
          ) : (
            <Button asChild variant="outline">
              <Link href="/login">로그인</Link>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={toggleTheme}
          >
            {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </nav>
    </header>
  );
}
