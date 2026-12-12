"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Grid2X2, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import titanicIcon from "@/public/logo/titanic-icon.png";
import sajuIcon from "@/public/logo/saju-icon.png";

const launcherItemClass = "flex flex-col items-center gap-2 rounded-xl p-2 text-sm font-medium";
const launcherIconClass = "size-16 rounded-full border border-border bg-secondary object-cover";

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
    () => false,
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
    <header className="border-b border-border bg-background font-sans">
      <nav aria-label="상단 네비게이션" className="mx-auto flex min-h-16 w-[calc(100%-2rem)] max-w-[70rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
        <Button asChild variant="ghost" className="h-auto gap-3 px-2 py-1">
          <Link href="/" aria-label="내비서 홈">
            <Image
              src="/logo/langtailor-logo.webp"
              alt=""
              width={256}
              height={265}
              unoptimized
              className="size-11 shrink-0 object-contain"
            />
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
              내비서
            </span>
          </Link>
        </Button>
        <div className="flex items-center gap-2 sm:gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="도구 런처" title="도구 런처">
                <Grid2X2 aria-hidden="true" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" sideOffset={12} aria-label="도구 런처" className="grid w-56 grid-cols-2 gap-2 rounded-2xl p-3">
              <Link href="/titanic" className={`${launcherItemClass} hover:bg-accent`}>
                <Image src={titanicIcon} alt="" sizes="64px" className={launcherIconClass} />
                타이타닉
              </Link>
              <div className={launcherItemClass}>
                <Image src={sajuIcon} alt="" sizes="64px" className={launcherIconClass} />
                재미사주
              </div>
            </PopoverContent>
          </Popover>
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
            className="rounded-full text-muted-foreground"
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
