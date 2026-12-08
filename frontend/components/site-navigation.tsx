import { useState } from "react";
import { House, Moon, Sun, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

type SiteNavigationProps = {
  loggedIn: boolean;
  onNavigate: (to: string) => void;
  onLogout: () => void;
};

export function SiteNavigation({ loggedIn, onNavigate, onLogout }: SiteNavigationProps) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const themeLabel = dark ? "라이트 모드로 전환" : "다크 모드로 전환";

  function toggleTheme() {
    const nextDark = !dark;
    document.documentElement.classList.toggle("dark", nextDark);
    setDark(nextDark);
    try {
      localStorage.setItem("naebiseo-theme", nextDark ? "dark" : "light");
    } catch {
      // The selected theme still applies to the current page.
    }
  }

  return (
    <header className="bg-background pt-2 font-sans">
      <nav aria-label="상단 네비게이션" className="mr-4 ml-20 flex max-w-[70rem] flex-wrap items-center justify-between gap-y-2 md:mx-auto md:w-[70%]">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost">
            <a href="/" aria-label="내비서 홈" onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onNavigate("/");
            }}>
              <House className="size-7" aria-hidden="true" /> 내비서
            </a>
          </Button>
          <Button asChild variant="ghost">
            <a
              href="/titanic"
              aria-label="타이타닉"
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onNavigate("/titanic");
              }}
            >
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
            </a>
          </Button>
        </div>
        <div className="flex items-center gap-4">
          <UserRound className="size-7" aria-hidden="true" />
          {loggedIn ? (
            <Button variant="outline" onClick={onLogout}>로그아웃</Button>
          ) : (
            <Button asChild variant="outline">
              <a href="/login" onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onNavigate("/login");
              }}>로그인</a>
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
