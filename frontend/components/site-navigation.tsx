"use client";

import { useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./site-navigation.module.css";
import { Grid2X2, LogOut, Moon, Sun } from "lucide-react";
import { SeoulClock } from "./seoul-clock";
import { Button } from "@/components/ui/button";
import { langFolder } from "@/lib/langfolder";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const launcherItemClass = "group flex flex-col items-center rounded-xl py-2 text-[11px] font-medium leading-4";
// Account for the different transparent margins in the three source images.
const launcherIconClass = "object-contain transition-transform duration-200 ease-out group-hover:scale-140 group-focus-visible:scale-140 motion-reduce:transition-none";

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

type SiteNavigationProps = {
  logo: string;
  brand: string;
  slogan: string;
};

export function SiteNavigation({ logo, brand, slogan }: SiteNavigationProps) {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const demo = useAppStore((state) => state.demo);
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  const themeLabel = dark ? "라이트 모드로 전환" : "다크 모드로 전환";

  useEffect(() => {
    // Google 로그인 후 돌아오면 백엔드의 로그인 쿠키로 상태를 확인한다.
    api<{ demo: boolean }>("/auth/session")
      .then(({ demo }) => setLoggedIn(true, demo))
      .catch(() => setLoggedIn(false));
  }, [setLoggedIn]);

  function logout() {
    api<{ ok: boolean }>("/auth/logout", {})
      .then((result) => {
        if (!result.ok) return;
        setLoggedIn(false);
        router.push("/");
      })
      .catch(() => {
        // 로그아웃이 실패하면 로그인 상태를 유지한다.
      });
  }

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
        <Link href="/" aria-label={`${brand} 홈`} className={styles.brand}>
          <Image src={logo} alt="" width={48} height={48} unoptimized />
          <span lang="en">
            <strong>{brand}</strong>
            <small className="text-muted-foreground">{slogan}</small>
          </span>
        </Link>
        {loggedIn && (
          <Button asChild variant="outline" className="h-[38px] rounded-[10px] px-2 shadow-none sm:px-3">
            <Link href={demo ? "/demo" : "/admin"}>관리자</Link>
          </Button>
        )}
        <SeoulClock />
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="size-[38px]" aria-label="도구 런처" title="도구 런처">
              <Grid2X2 aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={12}
            collisionPadding={8}
            aria-label="도구 런처"
            className="grid w-[min(21rem,calc(100vw-1rem))] grid-cols-3 px-0 py-1.5"
          >
            <PopoverClose asChild>
              {loggedIn ? (
                <button type="button" className={launcherItemClass} onClick={logout}>
                  <LogOut aria-hidden="true" className={`${launcherIconClass} my-2 size-8`} />
                  로그아웃
                </button>
              ) : (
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
              )}
            </PopoverClose>
            <PopoverClose asChild>
              <Link href={langFolder.uploadHref} className={launcherItemClass}>
                <Image src={langFolder.icon} alt="" width={68} height={68} className={`${launcherIconClass} size-12`} />
                {langFolder.uploadLabel}
              </Link>
            </PopoverClose>
            <PopoverClose asChild>
              <Link href="/persona" className={launcherItemClass}>
                <Image src="/images/사주한입/사주-아이콘.png" alt="" width={62} height={62} className={`${launcherIconClass} my-0.5 size-11`} />
                Persona
              </Link>
            </PopoverClose>
          </PopoverContent>
        </Popover>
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
