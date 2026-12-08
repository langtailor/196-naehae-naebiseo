import {
  AtSign,
  BookOpen,
  Bot,
  CodeXml,
  GraduationCap,
  House,
  Mail,
} from "lucide-react";

type FloatingRemoteProps = {
  path: string;
  onNavigate: (to: string) => void;
  onOpenMail: () => void;
};

const iconItemClass =
  "flex size-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900";

export function FloatingRemote({
  path,
  onNavigate,
  onOpenMail,
}: FloatingRemoteProps) {
  return (
    <aside
      aria-label="리모컨"
      className="fixed top-4 bottom-4 left-4 z-40 flex w-14 flex-col items-center justify-between rounded-2xl border border-border bg-background/95 p-2 shadow-[0_4px_20px_rgba(0,0,0,0.06)] backdrop-blur-xs"
    >
      <nav aria-label="주요 메뉴" className="flex flex-col items-center gap-2">
        <a
          href="/"
          aria-label="홈"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onNavigate("/");
          }}
          className={
            path === "/"
              ? "flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 transition-colors hover:bg-emerald-100"
              : iconItemClass
          }
        >
          <House className="size-5" aria-hidden="true" />
        </a>
        <button type="button" aria-label="학습" className={iconItemClass}>
          <GraduationCap className="size-5" aria-hidden="true" />
        </button>
        <button type="button" aria-label="AI" className={iconItemClass}>
          <Bot className="size-5" aria-hidden="true" />
        </button>
        <button type="button" aria-label="코드" className={iconItemClass}>
          <CodeXml className="size-5" aria-hidden="true" />
        </button>
        <button type="button" aria-label="문서" className={iconItemClass}>
          <BookOpen className="size-5" aria-hidden="true" />
        </button>
      </nav>

      <nav aria-label="소셜 및 문의" className="flex flex-col items-center gap-2">
        <a
          href="https://www.youtube.com/@langtaylor"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="YouTube"
          className={iconItemClass}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
            aria-hidden="true"
          >
            <rect x="2" y="5" width="20" height="14" rx="4" />
            <polygon points="10,9 16,12 10,15" />
          </svg>
        </a>
        <a
          href="https://www.instagram.com/langtailor/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className={iconItemClass}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
          </svg>
        </a>
        <a
          href="https://www.threads.com/@langtailor"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Threads"
          className={iconItemClass}
        >
          <AtSign className="size-5" aria-hidden="true" />
        </a>
        <a
          href="https://x.com/langtaylor"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X"
          className={iconItemClass}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
            aria-hidden="true"
          >
            <path d="M4 4l11.733 16h4.267l-11.733-16z" />
            <path d="M4 20l6.768-6.768m2.46-2.46l6.772-6.772" />
          </svg>
        </a>
        <button
          type="button"
          aria-label="메일 보내기"
          onClick={onOpenMail}
          className={iconItemClass}
        >
          <Mail className="size-5" aria-hidden="true" />
        </button>
      </nav>
    </aside>
  );
}
