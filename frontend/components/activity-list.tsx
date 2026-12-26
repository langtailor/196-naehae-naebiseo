"use client";

import { useState } from "react";
import Image from "next/image";
import { activities, langtailorUrl, type ActivityKind } from "@/lib/activities";

const filters = ["전체", "강의", "개발", "성과"] as const;
type Filter = (typeof filters)[number];

const numbered = activities.map((activity, index) => ({ ...activity, number: activities.length - index }));

function KindIcon({ kind }: { kind: Filter }) {
  if (kind === "전체" || kind === "강의") return <span aria-hidden="true" className="text-2xl leading-none">{kind === "전체" ? "📋" : "🎤"}</span>;
  return <Image src={`/images/activity/${kind === "개발" ? "laptop" : "award-trophy"}.webp`} alt="" width={30} height={30} unoptimized className="size-[30px] max-w-none object-contain" />;
}

function Period({ value }: { value: string | null }) {
  return value ? <time dateTime={value}>{value.replaceAll("-", ".")}</time> : "진행 중";
}

function KindCell({ kind }: { kind: ActivityKind }) {
  return <span title={kind}><KindIcon kind={kind} /><span className="sr-only">{kind}</span></span>;
}

export function ActivityList() {
  const [filter, setFilter] = useState<Filter>("전체");
  const rows = numbered.filter(({ kind }) => filter === "전체" || kind === filter);

  return (
    <section aria-labelledby="activity-list-title" className="mt-14">
      <h2 id="activity-list-title" className="text-2xl font-bold tracking-tight">활동기록</h2>
      <div role="group" aria-label="활동 구분" className="my-5 flex flex-wrap gap-x-5 gap-y-2">
        {filters.map(kind => (
          <button key={kind} type="button" aria-pressed={kind === filter} onClick={() => setFilter(kind)}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded text-sm text-muted-foreground underline-offset-8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:underline">
            <KindIcon kind={kind} />{kind}
          </button>
        ))}
      </div>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">시작일 최신순 강의·개발·성과 기록. 관련 성과는 해당 과정 바로 위에 표시</caption>
        <thead className="border-y text-muted-foreground">
          <tr className="*:px-2 *:py-3.5 *:font-medium *:whitespace-nowrap sm:*:px-4">
            <th scope="col">번호</th>
            <th scope="col">구분</th>
            <th scope="col">타이틀</th>
            <th scope="col" className="max-md:hidden">시작일</th>
            <th scope="col" className="max-md:hidden">종료일</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ number, kind, title, description, path, start, end }) => (
            <tr key={number} className="border-b *:px-2 *:py-5 hover:bg-foreground/4 sm:*:px-4">
              <td className="text-muted-foreground tabular-nums">{number}</td>
              <td><KindCell kind={kind} /></td>
              <th scope="row" className="w-full font-medium">
                {path ? <a href={langtailorUrl + path} target="_blank" rel="noopener noreferrer" className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">{title}</a> : title}
                {description && <p className="mt-1.5 text-xs leading-relaxed font-normal text-muted-foreground">{description}</p>}
                <p className="mt-1.5 text-xs font-normal text-muted-foreground tabular-nums md:hidden"><Period value={start} /> ~ <Period value={end} /></p>
              </th>
              <td className="whitespace-nowrap tabular-nums max-md:hidden"><Period value={start} /></td>
              <td className="whitespace-nowrap tabular-nums max-md:hidden"><Period value={end} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status" className="mt-4 text-sm text-muted-foreground">{rows.length}건 · 시작일 최신순 · 관련 성과는 과정 바로 위</p>
    </section>
  );
}
