import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { services } from "./services";
import { ManagementLink } from "./management-link";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { PwaLesson } from "./pwa-lesson";

export default function PersonaPage() {
  return (
    <main className="mx-auto min-h-(--content-min-height) w-[calc(100%-2rem)] max-w-[70rem] pb-16">
      <DetailBreadcrumb title="Persona" />
      <header className="mb-7">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Persona</h1>
          <ManagementLink />
        </div>
        <p className="mt-2 text-muted-foreground">사주팔자로 시작하는 AI 자기 탐색</p>
      </header>
      <ul aria-label="Persona 서비스" className="grid grid-cols-1 gap-x-5 gap-y-6 min-[521px]:grid-cols-2 min-[851px]:grid-cols-3">
        {services.map(({ id, title, description, image, alt, href, actionLabel }) => {
          const available = Boolean(href);
          const card = (
            <>
              <Image
                src={image}
                alt={alt}
                width={1536}
                height={1024}
                unoptimized
                className="block aspect-[3/2] h-auto w-full bg-[#f4f4f4] object-cover transition-[filter] duration-200 group-hover:brightness-[0.918]"
              />
              <div className="min-h-24 px-[18px] pt-[17px] pb-[22px]">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg leading-[1.4] font-bold tracking-[-0.35px]">{title}</h2>
                  <span className={`flex items-center gap-1 rounded-full px-2.5 py-[5px] text-xs leading-[1.25] whitespace-nowrap ${available ? "bg-[#222] text-white" : "bg-[#eee] text-[#5b5b5b]"}`}>
                    {actionLabel}
                    {available && <ArrowUpRight aria-hidden size={14} />}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-[1.6] text-[#535353]">{description}</p>
              </div>
            </>
          );
          return (
            <li
              key={id}
              id={id}
              className="group scroll-mt-24 overflow-hidden rounded-2xl bg-white text-[#171717] shadow-[0_4px_14px_#0002] transition duration-200 hover:bg-[#ededed] hover:shadow-lg motion-safe:hover:-translate-y-1"
            >
              {href ? (
                <Link href={href} className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-blue-600">
                  {card}
                </Link>
              ) : card}
            </li>
          );
        })}
      </ul>
      <details className="mt-10 space-y-4 rounded-2xl border p-5 text-sm leading-6">
        <summary className="cursor-pointer font-semibold">Persona 홈 화면에 설치하기</summary>
        <PwaLesson />
      </details>
    </main>
  );
}
