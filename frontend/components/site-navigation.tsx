"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./site-navigation.module.css";
import { Grid2X2, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import titanicIcon from "@/public/logo/titanic-icon.png";
import sajuIcon from "@/public/logo/saju-icon.png";

const launcherItemClass = "group flex flex-col items-center rounded-xl py-2 text-[11px] font-medium leading-4";
// Account for the different transparent margins in the three source images.
const launcherIconClass = "object-contain transition-transform duration-200 ease-out group-hover:scale-140 group-focus-visible:scale-140 motion-reduce:transition-none";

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
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <nav aria-label="상단 네비게이션" className={`container ${styles.navigation}`}>
        <Link href="/" aria-label="Naebiseo 홈" className={styles.brand}>
          <Image src="/logo/langtailor-logo.webp" alt="" width={52} height={54} unoptimized />
          <span lang="en">
            <strong>Naebiseo</strong>
            <small className="text-muted-foreground">My AI, Working My Way</small>
          </span>
        </Link>
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" className={styles.launcher} aria-label="도구 런처" title="도구 런처">
              <Grid2X2 aria-hidden="true" />
              <span>도구 런처</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={12}
            collisionPadding={8}
            aria-label="도구 런처"
            className="grid w-[min(21rem,calc(100vw-1rem))] grid-cols-3 rounded-2xl px-0 py-1.5"
          >
            <PopoverClose asChild>
              <Link href="/login" className={launcherItemClass}>
                <Image
                  src="/images/랭패밀리-아이콘/로그인.webp"
                  alt=""
                  width={48}
                  height={48}
                  className={`${launcherIconClass} my-2 size-8`}
                />
                로그인
              </Link>
            </PopoverClose>
            <PopoverClose asChild>
              <Link href="/titanic" className={launcherItemClass}>
                <Image src={titanicIcon} alt="" sizes="68px" className={`${launcherIconClass} size-12`} />
                타이타닉
              </Link>
            </PopoverClose>
            <div className={launcherItemClass}>
              <Image src={sajuIcon} alt="" sizes="62px" className={`${launcherIconClass} my-0.5 size-11`} />
              재미사주
            </div>
          </PopoverContent>
        </Popover>
        {loggedIn ? (
          <Button variant="outline" className={styles.login} onClick={() => setLoggedIn(false)}>로그아웃</Button>
        ) : (
          <Button asChild variant="outline" className={styles.login}>
            <Link href="/login">로그인 <span aria-hidden="true">↗</span></Link>
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-[38px] rounded-[10px] text-muted-foreground shadow-none"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={toggleTheme}
        >
          {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </Button>
      </nav>
    </header>
  );
}
