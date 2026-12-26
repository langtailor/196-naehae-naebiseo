"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const rowsPerPage = 2;
// Match the md and lg column counts of the card grid.
const breakpoints = ["(min-width: 48rem)", "(min-width: 64rem)"];

function subscribeColumns(onChange: () => void) {
  const queries = breakpoints.map(query => window.matchMedia(query));
  queries.forEach(query => query.addEventListener("change", onChange));
  return () => queries.forEach(query => query.removeEventListener("change", onChange));
}

const getColumns = () => 1 + breakpoints.filter(query => window.matchMedia(query).matches).length;

type ProjectBrowserProps<T> = {
  items: T[];
  searchText: (item: T) => string;
  renderCard: (item: T) => ReactNode;
};

export function ProjectBrowser<T>({ items, searchText, renderCard }: ProjectBrowserProps<T>) {
  const [query, setQuery] = useState("");
  const [selectedPage, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);
  const columns = useSyncExternalStore(subscribeColumns, getColumns, () => 3);

  const terms = query.trim().toLowerCase().split(/\s+/);
  const results = items.filter(item => {
    const text = searchText(item).toLowerCase();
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
        {results.slice((page - 1) * pageSize, page * pageSize).map(renderCard)}
      </div>
      {results.length > 0 && (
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
