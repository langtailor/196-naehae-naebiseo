"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AdminGuard } from "@/components/admin-guard";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { services } from "@/app/persona/services";

const filters = [
  { label: "전체", items: services },
  { label: "운영 중", items: services.filter(service => service.href) },
  { label: "준비 중", items: services.filter(service => !service.href) },
];

export default function AdminPersonaPage() {
  const [filter, setFilter] = useState(filters[0]);

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-8">
      <AdminGuard>
        <DetailBreadcrumb title="페르소나 관리" parent={{ href: "/admin", title: "관리자 모드" }} />
        <header className="flex items-center justify-between overflow-hidden rounded-2xl border bg-[#fafafa] text-[#171717]">
          <div className="shrink-0 p-5 sm:p-8">
            <h1 className="text-xl font-bold tracking-tight sm:text-3xl">페르소나 관리</h1>
            <Link href="/persona" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#176b5c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#115246]">
              페르소나 페이지 보기 <ArrowUpRight size={16} />
            </Link>
          </div>
          <Image src="/images/사주한입/saju-line-art.webp" alt="" width={360} height={200}
            unoptimized className="h-36 min-w-0 object-cover object-center mix-blend-multiply sm:h-48" />
        </header>
        <section aria-label="서비스 관리" className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <div role="group" aria-label="운영 상태" className="flex flex-wrap gap-1 border-b p-3 sm:gap-2 sm:p-4">
            {filters.map(option => (
              <button key={option.label} type="button" aria-pressed={filter === option}
                onClick={() => setFilter(option)}
                className="cursor-pointer rounded-full px-2 py-2 text-xs font-semibold hover:bg-secondary aria-pressed:bg-foreground aria-pressed:text-background sm:px-4 sm:text-sm">
                {option.label} {option.items.length}
              </button>
            ))}
          </div>
          <ul className="divide-y">
            {filter.items.map(({ id, image, title, description, href }) => (
              <li key={id} className="flex items-center gap-3 p-3 sm:gap-5 sm:px-6 sm:py-4">
                <Image src={image} alt="" width={96} height={64} unoptimized
                  className="hidden rounded-2xl object-cover sm:block" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold sm:text-base">{title}</h2>
                    <span className={`inline-flex items-center gap-1.5 text-xs ${href ? "text-primary" : "text-muted-foreground"}`}>
                      <span className={`size-1.5 rounded-full ${href ? "bg-emerald-500" : "bg-zinc-400"}`} />
                      {href ? "운영 중" : "준비 중"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs break-keep text-muted-foreground sm:text-sm">{description}</p>
                </div>
                <Link href={href ?? `/persona#${id}`} aria-label={`${title} ${href ? "실습 열기" : "카드 보기"}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-secondary sm:text-sm">
                  {href ? "실습 열기" : "카드 보기"} <ArrowRight size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </AdminGuard>
    </main>
  );
}
