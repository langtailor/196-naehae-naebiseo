import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AtSign,
  BookOpen,
  Bot,
  Cloud,
  CodeXml,
  Container,
  Database,
  FolderKanban,
  GitFork,
  GraduationCap,
  House,
  ListChecks,
  Mail,
  NotebookPen,
  Presentation,
  Server,
  ShipWheel,
  Triangle,
  Zap,
} from "lucide-react";

type FloatingRemoteProps = {
  path: string;
  onNavigate: (to: string) => void;
  onOpenMail: () => void;
};

type ToolItem = {
  name: string;
  href?: string;
  icon: ReactNode;
};

const AI_TOOLS: ToolItem[] = [
  {
    name: "ChatGPT",
    href: "https://chatgpt.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-5 text-foreground" aria-hidden="true">
        <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.896zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5Z" />
      </svg>
    ),
  },
  {
    name: "Claude",
    href: "https://claude.ai",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="#D97757" strokeWidth="2" strokeLinecap="round" className="size-5" aria-hidden="true">
        <path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M18.4 5.6l-3.2 3.2M8.8 15.2l-3.2 3.2M8.5 3.8l1.8 4.2M13.7 16l1.8 4.2M20.2 8.5l-4.2 1.8M8 13.7l-4.2 1.8" />
      </svg>
    ),
  },
  {
    name: "Gemini",
    href: "https://gemini.google.com",
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <defs>
          <linearGradient id="gemini-remote-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="45%" stopColor="#06B6D4" />
            <stop offset="75%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#EF4444" />
          </linearGradient>
        </defs>
        <path
          d="M12 2C12 7.5 16.5 12 22 12C16.5 12 12 16.5 12 22C12 16.5 7.5 12 2 12C7.5 12 12 7.5 12 2Z"
          fill="url(#gemini-remote-grad)"
        />
      </svg>
    ),
  },
  {
    name: "Grok",
    href: "https://grok.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5 text-foreground" aria-hidden="true">
        <path d="M17.5 7.2A7 7 0 1 0 18.8 14" />
        <path d="M5 19L19.5 4.5" />
      </svg>
    ),
  },
  {
    name: "Hugging Face",
    href: "https://huggingface.co",
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <circle cx="12" cy="11.5" r="8.5" fill="#FFD21E" stroke="#CA8A04" strokeWidth="1.2" />
        <circle cx="9.2" cy="9.8" r="1.1" fill="#1F2937" />
        <circle cx="14.8" cy="9.8" r="1.1" fill="#1F2937" />
        <circle cx="7.4" cy="12" r="1.2" fill="#FB7185" opacity="0.7" />
        <circle cx="16.6" cy="12" r="1.2" fill="#FB7185" opacity="0.7" />
        <path d="M9 13.3c.9 1.4 5.1 1.4 6 0" fill="none" stroke="#1F2937" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M5.5 15.5c-.8 1.3-.3 3.2 1 3.7 1 .4 2.1-.2 2.5-1.2M18.5 15.5c.8 1.3.3 3.2-1 3.7-1 .4-2.1-.2-2.5-1.2" fill="#FFD21E" stroke="#CA8A04" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Higgsfield",
    href: "https://higgsfield.ai",
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#BEF264" />
        <path
          d="M7.5 10.5c1.5-3 4.8-3 4.3 0-.5 2.7-4.3 4.5-3.3 6.2 1 1.6 4.8-.5 7.8-4.2"
          fill="none"
          stroke="#18181B"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: "Ollama",
    href: "https://ollama.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-5 text-foreground" aria-hidden="true">
        <path d="M8 8V4.5c0-1 .8-1.5 1.6-1l1.4 2h2l1.4-2c.8-.5 1.6 0 1.6 1V8" />
        <path d="M6.5 12c0-2.5 2-4.5 5.5-4.5s5.5 2 5.5 4.5c0 1.3-.3 2.5-.8 3.5.3.8.3 2 .3 3.5H7c0-1.5 0-2.7.3-3.5-.5-1-.8-2.2-.8-3.5z" />
        <circle cx="9.8" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="14.2" cy="11.5" r="0.8" fill="currentColor" stroke="none" />
        <path d="M10.8 14c.4.6 1 .6 1.2 0 .2.6.8.6 1.2 0" />
      </svg>
    ),
  },
];

const DEVELOPMENT_TOOLS: ToolItem[] = [
  { name: "GitHub", href: "https://github.com", icon: <GitFork className="size-5" aria-hidden="true" /> },
  { name: "Cloudflare", href: "https://www.cloudflare.com", icon: <Cloud className="size-5 text-orange-500" aria-hidden="true" /> },
  { name: "Vercel", href: "https://vercel.com", icon: <Triangle className="size-5 fill-current text-foreground" aria-hidden="true" /> },
  { name: "Neon", href: "https://neon.com", icon: <Database className="size-5 text-emerald-600" aria-hidden="true" /> },
  { name: "Supabase", href: "https://supabase.com/dashboard", icon: <Zap className="size-5 text-emerald-600" aria-hidden="true" /> },
  { name: "Docker", href: "https://www.docker.com", icon: <Container className="size-5 text-sky-600" aria-hidden="true" /> },
  { name: "Kubernetes", href: "https://kubernetes.io", icon: <ShipWheel className="size-5 text-blue-600" aria-hidden="true" /> },
  { name: "AWS", href: "https://aws.amazon.com", icon: <Server className="size-5" aria-hidden="true" /> },
];

const CLASSROOM_ITEMS: ToolItem[] = [
  { name: "AI 쇼룸", icon: <Bot className="size-5" aria-hidden="true" /> },
  { name: "에이전트", icon: <Bot className="size-5" aria-hidden="true" /> },
  { name: "활동기록", icon: <NotebookPen className="size-5" aria-hidden="true" /> },
  { name: "강의노트", icon: <BookOpen className="size-5" aria-hidden="true" /> },
  { name: "기술문답", icon: <ListChecks className="size-5" aria-hidden="true" /> },
  { name: "프로젝트", icon: <FolderKanban className="size-5" aria-hidden="true" /> },
  { name: "슬라이드", icon: <Presentation className="size-5" aria-hidden="true" /> },
  { name: "기업정보", icon: <GraduationCap className="size-5" aria-hidden="true" /> },
];

const TOOL_MENUS = [
  { label: "강의실", icon: GraduationCap, tools: CLASSROOM_ITEMS, staticList: true },
  { label: "AI 도구", icon: Bot, tools: AI_TOOLS },
  { label: "개발 도구", icon: CodeXml, tools: DEVELOPMENT_TOOLS },
];

const iconItemClass =
  "flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground";

const toolRowClass =
  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground";

export function FloatingRemote({
  path,
  onNavigate,
  onOpenMail,
}: FloatingRemoteProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const openMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;

    function handleMouseDown(event: MouseEvent) {
      if (openMenuRef.current && !openMenuRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }

    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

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
              ? "flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-900"
              : iconItemClass
          }
        >
          <House className="size-5" aria-hidden="true" />
        </a>
        {TOOL_MENUS.map(({ label, icon: Icon, tools, staticList }) => (
          <div key={label} ref={openMenu === label ? openMenuRef : null} className="relative">
            <button
              type="button"
              aria-label={label}
              aria-expanded={openMenu === label}
              aria-haspopup={staticList ? undefined : "menu"}
              onClick={() => setOpenMenu((open) => (open === label ? null : label))}
              className={
                openMenu === label
                  ? "flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 ring-2 ring-emerald-800 dark:ring-emerald-400 transition-colors"
                  : iconItemClass
              }
            >
              <Icon className="size-5" aria-hidden="true" />
            </button>

            {openMenu === label && (
              <div
                role={staticList ? "region" : "menu"}
                aria-label={label}
                className="absolute top-0 left-14 z-50 w-52 rounded-2xl border border-border bg-background p-2 shadow-lg"
              >
                <p className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  {label}
                </p>
                <div className="mt-0.5 flex flex-col gap-0.5">
                  {tools.map((tool) => {
                    const content = (
                      <>
                        <span className="flex size-5 shrink-0 items-center justify-center">
                          {tool.icon}
                        </span>
                        <span>{tool.name}</span>
                      </>
                    );

                    return tool.href ? (
                      <a
                        key={tool.name}
                        role="menuitem"
                        href={tool.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpenMenu(null)}
                        className={`${toolRowClass} transition-colors hover:bg-accent hover:text-accent-foreground`}
                      >
                        {content}
                      </a>
                    ) : (
                      <div key={tool.name} className={toolRowClass}>
                        {content}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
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
