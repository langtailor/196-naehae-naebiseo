"use client";

import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { useRef } from "react";
import { officeTools } from "@/lib/ai-tools";

export function OfficeTools() {
  const panel = useRef<HTMLDialogElement>(null);

  return (
    <>
      <div className="absolute left-1/2 top-[74.84%] w-[24.55%] -translate-x-1/2">
        <Image src="/images/office-display.svg" alt="" width={410} height={190} unoptimized className="block h-auto w-full" />
        {officeTools.map(([name, href, icon], index) => {
          const offset = index - 2;
          const depth = [18, 29, 48][Math.abs(offset)];
          return (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}
              style={{ left: (50 + offset * 18) + "%", top: depth + "%" }}
              className="group absolute flex size-[4.4cqw] -translate-1/2 items-center justify-center rounded-lg hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white">
              <span className="absolute bottom-[2%] h-[27%] w-[90%] rounded-[50%] border-2 border-[#754015] bg-[#ffda73] shadow-[0_3px_0_#8c4215,0_6px_3px_#47231188]" />
              <span className="relative flex size-[3.5cqw] items-center justify-center rounded-[22%] border-2 border-[#5a341c] bg-[#fffaf0] shadow-[inset_0_-3px_0_#e6c593,0_2px_0_#9b5d21] transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-focus-visible:-translate-y-1">
                <Image src={`/footer/${icon}`} alt="" width={24} height={24} unoptimized className="size-[75%] object-contain" />
              </span>
              <span className="absolute top-full hidden rounded bg-[#fffaf0] px-2 py-1 text-xs font-bold text-[#28352d] shadow-md group-hover:block group-focus-visible:block">{name}</span>
            </a>
          );
        })}
      </div>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-controls="office-tools"
        onClick={() => panel.current?.showModal()}
        className="group absolute bottom-[26%] left-1/2 flex -translate-x-1/2 cursor-pointer items-start rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="rounded bg-[#fffaf0] px-2 py-1 text-[clamp(11px,1.1cqw,13px)] font-bold text-[#28352d] shadow-md group-hover:bg-white">
          AI 도구실
        </span>
      </button>
      <dialog
        ref={panel}
        id="office-tools"
        aria-labelledby="office-tools-title"
        className="fixed inset-auto right-0 bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border bg-background p-4 text-foreground shadow-xl backdrop:bg-black/25 sm:right-6 sm:bottom-6 sm:w-96 sm:rounded-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="office-tools-title" className="text-lg font-bold">AI 도구 바로가기</h2>
          <button type="button" aria-label="닫기" onClick={() => panel.current?.close()}
            className="cursor-pointer rounded-lg p-2 hover:bg-muted">
            <X size={18} />
          </button>
        </div>
        <div className="grid gap-2 min-[360px]:grid-cols-2">
          {officeTools.map(([name, href, icon]) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-2 rounded-xl border px-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
              <Image src={`/footer/${icon}`} alt="" width={22} height={22} unoptimized
                className="size-[22px] rounded bg-white object-contain" />
              {name}
              <ArrowUpRight aria-hidden size={14} className="ml-auto shrink-0 text-muted-foreground" />
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
