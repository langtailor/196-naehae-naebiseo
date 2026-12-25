"use client";

import { useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./site-navigation.module.css";
import { LogOut, Moon, Sun } from "lucide-react";
import { SeoulClock } from "./seoul-clock";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useAppStore, type Session } from "@/lib/store";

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
  const role = useAppStore((state) => state.role);
  const loggedIn = role !== null;
  const setRole = useAppStore((state) => state.setRole);
  const dark = useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
  const themeLabel = dark ? "라이트 모드로 전환" : "다크 모드로 전환";

  useEffect(() => {
    // Google 로그인 후 돌아오면 백엔드의 로그인 쿠키로 상태를 확인한다.
    api<Session>("/auth/session")
      .then(({ role }) => setRole(role))
      .catch(() => setRole(null));
  }, [setRole]);

  function logout() {
    api<{ ok: boolean }>("/auth/logout", {})
      .then((result) => {
        if (!result.ok) return;
        setRole(null);
        window.location.replace("/");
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
        <Button asChild variant="outline" className="h-[38px] rounded-[10px] px-2 shadow-none sm:px-3">
          <Link href={!loggedIn ? "/login" : role === "admin" ? "/admin" : "/classroom"}>
            {!loggedIn ? "로그인" : role === "admin" ? "관리자" : "강의실"}
          </Link>
        </Button>
        <SeoulClock />
        {loggedIn && (
          <Button type="button" variant="ghost" size="icon" className="size-[38px]"
            aria-label="로그아웃" title="로그아웃" onClick={logout}>
            <LogOut aria-hidden="true" />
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
