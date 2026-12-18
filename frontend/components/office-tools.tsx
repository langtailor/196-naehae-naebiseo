"use client";

import Image from "next/image";
import { ArrowUpRight, X } from "lucide-react";
import { useRef } from "react";
import { aiTools } from "@/lib/ai-tools";

export function OfficeTools() {
  const panel = useRef<HTMLDialogElement>(null);

  return (
    <>
      {/* One hit area covers the nameplate and the shared monitor below it. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-controls="office-tools"
        onClick={() => panel.current?.showModal()}
        className="group absolute bottom-[17%] left-1/2 flex h-[7cqw] min-h-14 -translate-x-1/2 cursor-pointer items-start rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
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
          {aiTools.map(([name, href, icon]) => (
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
