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
    title: "랭패밀리",
    links: [
      ["랭테일러", "https://langtailor.com/", "랭테일러-바늘.webp"],
      ["랭컷", "https://langcut.com/", "랭컷-가위.webp"],
      ["랭쿡", "https://langcook.com/", "랭쿡-쓰레드.webp"],
      ["랭킵", "https://langkeep.com/", "랭킵-옷핀.webp"],
      ["랭폴더", "https://langfolder.com/", "랭폴더-줄자.webp"],
      ["랭퀀트", "https://langquants.com/", "랭퀀트-과녁.webp"],
    ],
  },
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

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-white px-5 py-11 font-sans text-sm text-muted-foreground antialiased min-[801px]:px-7 min-[901px]:py-16 min-[1101px]:px-12 dark:bg-[#2e2e2e]">
      <div className="mx-auto grid max-w-[640px] items-start gap-9 md:max-w-[768px] min-[901px]:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] min-[901px]:gap-12 lg:max-w-[1024px] xl:max-w-[1240px]">
        <div>
          <a href="https://langtailor.com/" className="flex w-fit items-center gap-2.5 text-[23px] font-bold tracking-[-0.04em] text-foreground">
            <Image src="/logo/langtailor-logo.webp" alt="" width={40} height={40} unoptimized />
            LangTailor
          </a>
          <div className="mt-5 text-base">
            <p className="font-semibold text-foreground">Tailored AI For You</p>
            <p>내 일에 맞게 , AI 를 재단하다</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {socialLinks.map(([name, href, Icon]) => (
              <a key={name} href={href} aria-label={name} title={name} target="_blank" rel="noopener noreferrer" className="grid h-11 w-9 place-items-center hover:text-foreground">
                {typeof Icon === "string" ? (
                  <Image src={`/footer/${Icon}`} alt="" width={22} height={22} unoptimized className="dark:brightness-150" />
                ) : (
                  <Icon size={22} aria-hidden="true" />
                )}
              </a>
            ))}
          </div>
          <p className="mt-6 text-[13px]">© LangTailor</p>
        </div>
        <nav aria-label="하단 바로가기" className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {groups.map(({ title, links }) => {
            const family = title === "랭패밀리";
            const size = family ? 33 : 22;
            const directory = family ? "/images/랭패밀리-아이콘" : "/footer";
            return (
              <div key={title}>
                <h2 className="mb-2 text-[15px] font-bold text-foreground">{title}</h2>
                <ul>
                  {links.map(([name, href, Icon]) => (
                    <li key={name}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[38px] items-center gap-2 hover:text-foreground hover:underline hover:underline-offset-3"
                      >
                        {typeof Icon === "string" ? (
                          <Image
                            src={`${directory}/${Icon}`}
                            alt=""
                            width={size}
                            height={size}
                            unoptimized
                            className={`shrink-0 object-contain ${family ? "size-[33px]" : "size-[22px]"} ${Icon === "github.svg" ? "dark:brightness-150" : "dark:rounded-[3px] dark:bg-white"}`}
                          />
                        ) : (
                          <Icon size={size} aria-hidden="true" />
                        )}
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
