"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { langkeepUrl, leadProjects } from "@/lib/about-projects";
import { projects } from "@/lib/projects";
import { ProjectCard, cardActionClass, CardActionLabel } from "./project-card";

function ProjectImage({ src }: { src: string }) {
  // The Seoul reference includes the entire card. Show only its top illustration.
  const fullCard = src === "/images/seoul-cctv.png";
  return (
    <div className="flex aspect-video items-center justify-center overflow-hidden">
      <Image
        src={src}
        alt=""
        width={fullCard ? 1122 : 880}
        height={fullCard ? 1402 : 495}
        unoptimized={src.startsWith("https://")}
        sizes="(max-width: 429px) 100vw, 448px"
        className={fullCard
          ? "aspect-[1122/568] w-[108%] max-w-none shrink-0 object-cover object-top"
          : "aspect-video w-full object-cover"}
      />
    </div>
  );
}

const allProjects = [
  ...projects.map(project => ({ ...project, source: "실습 프로젝트" })),
  ...leadProjects.map(({ title, subtitle, detail, description, path, image }) => ({
    name: title, title, category: subtitle, source: "리드 프로젝트", image, icon: undefined, description,
    tags: detail.split(/ [×·] /), href: `${langkeepUrl}${path}`,
  })),
];

const rowsPerPage = 2;
// Match the md and lg column counts of the card grid.
const breakpoints = ["(min-width: 48rem)", "(min-width: 64rem)"];

function subscribeColumns(onChange: () => void) {
  const queries = breakpoints.map(query => window.matchMedia(query));
  queries.forEach(query => query.addEventListener("change", onChange));
  return () => queries.forEach(query => query.removeEventListener("change", onChange));
}

const getColumns = () => 1 + breakpoints.filter(query => window.matchMedia(query).matches).length;

export function ProjectCards() {
  const [query, setQuery] = useState("");
  const [selectedPage, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);
  const columns = useSyncExternalStore(subscribeColumns, getColumns, () => 3);

  const terms = query.trim().toLowerCase().split(/\s+/);
  const results = allProjects.filter(({ name, title, category, source, description, tags }) => {
    const text = [name, title, category, source, description, ...tags].join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  });
  const pageSize = columns * rowsPerPage;
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Math.min(selectedPage, pages);

  function goTo(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <div ref={topRef} className="mx-auto mt-8 max-w-xl scroll-mt-24">
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="프로젝트 검색"
            placeholder="프로젝트 이름, 주제, 기술로 검색"
            value={query}
            onChange={event => { setQuery(event.target.value); setPage(1); }}
            className="h-11 bg-card pl-10"
          />
        </div>
        <p role="status" className="mt-2 text-center text-xs text-muted-foreground tabular-nums">프로젝트 {results.length}개</p>
      </div>
      {!results.length && <p className="py-20 text-center text-sm text-muted-foreground">검색 결과가 없습니다. 다른 단어로 검색해 보세요.</p>}
      <div className="mt-6 grid justify-center gap-6 md:grid-cols-[repeat(2,minmax(0,397px))] lg:grid-cols-[repeat(3,minmax(0,397px))]">
        {results.slice((page - 1) * pageSize, page * pageSize).map(({ name, image, icon, href, ...project }) => (
          <ProjectCard
            key={name}
            {...project}
            visual={
              <div className="relative bg-white transition-colors duration-200 group-hover:bg-[#eaeaea]">
                <div className="mix-blend-multiply grayscale">
                  <ProjectImage src={image} />
                </div>
                {icon && (
                  <Image
                    src={icon}
                    alt=""
                    width={104}
                    height={104}
                    className={`absolute bottom-0 left-0 w-20 translate-y-1/2 min-[375px]:w-[104px] drop-shadow-sm ${href === "/seoul-cctv" ? "scale-[0.67]" : ""} ${href === "/local-llm" ? "aspect-square scale-[0.58] object-contain" : ""}`}
                  />
                )}
              </div>
            }
          >
            <Link
              href={href}
              {...(href.startsWith("https://") && { target: "_blank", rel: "noopener noreferrer" })}
              className={cardActionClass}
              aria-label={`${project.title} 프로젝트 상세보기`}
            >
              <CardActionLabel>프로젝트 상세보기</CardActionLabel>
            </Link>
          </ProjectCard>
        ))}
      </div>
      {pages > 1 && (
        <nav aria-label="프로젝트 페이지" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
          <Button variant="outline" disabled={page <= 1} onClick={() => goTo(page - 1)}>이전</Button>
          {Array.from({ length: pages }, (_, index) => index + 1).map(number => (
            <Button
              key={number}
              size="icon"
              variant={number === page ? "default" : "ghost"}
              aria-label={`${number}페이지`}
              aria-current={number === page ? "page" : undefined}
              onClick={() => goTo(number)}
            >
              {number}
            </Button>
          ))}
          <Button variant="outline" disabled={page >= pages} onClick={() => goTo(page + 1)}>다음</Button>
        </nav>
      )}
    </>
  );
}
