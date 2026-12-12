import Image from "next/image";
import { AtSign, Mail, NotebookPen } from "lucide-react";

const socialLinks = [
  ["YouTube", "https://www.youtube.com/@langtaylor", "youtube.svg"],
  ["Instagram", "https://www.instagram.com/langtailor/", "instagram.svg"],
  ["Threads", "https://www.threads.com/@langtailor", AtSign],
  ["X", "https://x.com/langtaylor", "x.svg"],
  ["이메일", "mailto:taylor@langtailor.com", Mail],
] as const;

const groups = [
  {
    title: "학습",
    links: [
      ["VS Code", "https://code.visualstudio.com/download", "vscode.png"],
      ["Evernote", "https://evernote.com/", "evernote.svg"],
      ["Notion", "https://www.notion.so/", NotebookPen],
      ["CLASS101", "https://class101.net/ko?viewMode=svod", "class101.webp"],
    ],
  },
  {
    title: "개발 도구",
    links: [
      ["GitHub", "https://github.com/langtailor", "github.svg"],
      ["Cloudflare", "https://www.cloudflare.com/", "cloudflare.svg"],
      ["Vercel", "https://vercel.com/", "vercel.svg"],
      ["Neon", "https://neon.com/", "neon.svg"],
      ["Docker", "https://www.docker.com/", "docker.svg"],
      ["Kubernetes", "https://kubernetes.io/", "kubernetes.svg"],
      ["AWS", "https://aws.amazon.com/", "aws.svg"],
    ],
  },
  {
    title: "AI 도구",
    links: [
      ["ChatGPT", "https://chatgpt.com/", "chatgpt.svg"],
      ["Claude", "https://claude.ai/", "claude.svg"],
      ["Gemini", "https://gemini.google.com/", "gemini.svg"],
      ["Grok", "https://grok.com/", "grok.svg"],
      ["Hugging Face", "https://huggingface.co/langtailor", "huggingface.svg"],
      ["Higgsfield", "https://higgsfield.ai/", "higgsfield.png"],
      ["Ollama", "https://ollama.com/", "ollama.svg"],
    ],
  },
] as const;

export function HomeFooter() {
  return (
    <footer className="border-t border-gray-200 bg-white py-10 font-sans antialiased text-sm text-neutral-500 sm:py-16 dark:border-border dark:bg-card dark:text-muted-foreground">
      <div className="mx-auto grid w-[calc(100%-2rem)] max-w-[68rem] gap-y-10 sm:grid-cols-3 lg:grid-cols-[45.3%_21.2%_21.2%_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <a href="https://langtailor.com/" className="flex w-fit items-center gap-2.5 text-[22px] font-bold tracking-tight text-neutral-900 dark:text-foreground">
            <Image src="/logo/langtailor-logo.webp" alt="" width={40} height={40} unoptimized />
            LangTailor
          </a>
          <div className="mt-5 text-base">
            <p className="font-semibold text-neutral-900 dark:text-foreground">Tailored AI For You</p>
            <p>내 일에 맞게 , AI 를 재단하다</p>
          </div>
          <div className="mt-4 flex gap-1.5">
            {socialLinks.map(([name, href, Icon]) => (
              <a key={name} href={href} aria-label={name} title={name} target="_blank" rel="noopener noreferrer" className="grid size-9 place-items-center rounded-md hover:bg-neutral-100 dark:hover:bg-accent">
                {typeof Icon === "string" ? (
                  <Image src={`/footer/${Icon}`} alt="" width={20} height={20} unoptimized className="dark:brightness-150" />
                ) : (
                  <Icon size={20} aria-hidden="true" />
                )}
              </a>
            ))}
          </div>
          <p className="mt-7 text-[13px]">© LangKeep</p>
        </div>
        {groups.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-4 font-semibold text-neutral-900 dark:text-foreground">{title}</h2>
            <ul className="space-y-4">
              {links.map(([name, href, Icon]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="flex w-fit items-center gap-2 hover:underline">
                    {typeof Icon === "string" ? (
                      <Image
                        src={`/footer/${Icon}`}
                        alt=""
                        width={22}
                        height={22}
                        unoptimized
                        className="size-[22px] object-contain dark:rounded-sm dark:bg-white"
                      />
                    ) : (
                      <Icon size={22} aria-hidden="true" />
                    )}
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
