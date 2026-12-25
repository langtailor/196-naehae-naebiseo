"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Play, Search } from "lucide-react";
import { developmentVideos } from "@/lib/development-videos";
import { projects } from "@/lib/projects";
import { socialLinks } from "@/lib/social-links";
import { OfficePopover } from "./office-popover";

const categories = ["전체", "개발영상", "문서", "코드"] as const;
type Category = (typeof categories)[number];
type Resource = { title: string; keywords?: string } & (
  | { category: "문서" | "개발영상"; href: string }
  | { category: "코드"; code: string }
);

const resources: Resource[] = [
  ...developmentVideos.map(({ id, title }) => ({
    category: "개발영상" as const, title, href: "https://www.youtube.com/watch?v=" + id,
  })),
  ...projects.map(project => ({
    category: "문서" as const, title: project.name + " · " + project.category,
    keywords: [project.description, ...project.tags].join(" "), href: project.href,
  })),
  {
    category: "코드", title: "FastAPI · 첫 API 만들기", keywords: "파이썬 서버",
    code: `from fastapi import FastAPI

app = FastAPI()

@app.get("/hello")
def hello():
    return {"message": "안녕하세요!"}`,
  },
  {
    category: "코드", title: "타이타닉 · 등급별 생존율 계산", keywords: "파이썬 데이터 분석",
    code: `import pandas as pd

df = pd.read_csv("train.csv")
rate = df.groupby("Pclass")["Survived"].mean()
print((rate * 100).round(1))`,
  },
  {
    category: "코드", title: "Git · 변경 사항 확인하기",
    code: "git status --short\ngit diff\ngit diff --cached",
  },
];

const channel = socialLinks.find(([name]) => name === "YouTube")?.[1];

export function KnowledgeSearch() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Category>("전체");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const results = resources.filter(item => {
    if (active !== "전체" && item.category !== active) return false;
    const text = [item.title, item.keywords, item.category, "code" in item ? item.code : ""].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });

  return (
    <OfficePopover id="development-search" title="랭테일러 개발 지식 검색">
      <div className="col-span-2 min-w-0">
        <label className="flex items-center gap-2 rounded-lg border border-[#c9b99a] bg-white px-3 focus-within:ring-2 focus-within:ring-[#126852]">
          <Search size={16} />
          <input type="search" aria-label="개발 지식 검색" placeholder="무엇을 배우고 싶으세요?"
            value={query} onChange={event => setQuery(event.target.value)}
            className="h-10 min-w-0 flex-1 text-base outline-none placeholder:text-stone-500" />
        </label>
        <div className="my-3 flex gap-1">
          {categories.map(category => (
            <button type="button" key={category} aria-pressed={category === active} onClick={() => setActive(category)}
              className="min-h-8 flex-1 cursor-pointer rounded-md text-xs font-bold hover:bg-[#ede3c8] aria-pressed:bg-[#126852] aria-pressed:text-white">
              {category}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mb-1 text-xs font-semibold text-[#74583a]">
          {!query.trim() && active === "개발영상" ? "최근 등록된 개발영상" : active} · {results.length}건
        </p>
        <ul key={active + query} className="max-h-[min(32dvh,16rem)] overflow-y-auto overscroll-contain border-y border-dashed border-[#d5c5a4]">
          {results.map(item => (
            <li key={item.title} className="border-b border-[#ede3c8] last:border-0">
              {item.category === "코드" ? (
                <details>
                  <summary className="cursor-pointer px-1 py-3 hover:bg-[#d9f5e9]">{item.title}</summary>
                  <pre className="overflow-auto rounded bg-[#162e32] p-3 text-xs leading-5 text-[#bef0df]"><code>{item.code}</code></pre>
                </details>
              ) : item.category === "개발영상" ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="py-2">
                  <Play size={14} className="shrink-0 fill-red-700 text-red-700" />{item.title}
                </a>
              ) : (
                <Link href={item.href}><BookOpen size={15} />{item.title}</Link>
              )}
            </li>
          ))}
        </ul>
        {!results.length && <p className="py-4 text-center">검색 결과가 없습니다. 다른 단어로 검색해 보세요.</p>}
        {(!query.trim() || channel) && (
          <a href={query.trim() ? channel + "/search?query=" + encodeURIComponent(query.trim()) : "https://langtailor.com/"}
            target="_blank" rel="noopener noreferrer" className="mt-1 justify-center font-semibold text-[#126852]">
            {query.trim() ? "유튜브 채널에서 검색" : "전체 영상 보기"} <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </OfficePopover>
  );
}
