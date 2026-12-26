"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ProjectVideo({ title, image, youtubeId }: { title: string; image: string; youtubeId: string }) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`${title} 시연 영상 보기`}
        className="relative z-10 block aspect-video w-full cursor-pointer focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#171717]"
      >
        <Image src={image} alt="" fill unoptimized className="object-contain mix-blend-multiply grayscale" />
        <span className="absolute right-3 bottom-3 flex size-[34px] items-center justify-center rounded-full bg-[#171717] text-white">
          <Play aria-hidden className="size-3.5 fill-current" />
        </span>
      </DialogTrigger>
      <DialogContent
        // Keep focus out of the YouTube iframe so ESC reaches the dialog.
        onOpenAutoFocus={event => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
        }}
        className="w-[min(calc(100vw-2rem),calc((100dvh-7rem)*16/9))] gap-0 overflow-hidden p-0 sm:max-w-5xl"
      >
        <DialogTitle className="py-4 pr-12 pl-4 text-sm">{title}</DialogTitle>
        <DialogDescription className="sr-only">프로젝트 시연 영상. 닫기 버튼이나 ESC 키로 닫을 수 있습니다.</DialogDescription>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
          title={`${title} 시연 영상`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          className="aspect-video w-full border-0 bg-black"
        />
      </DialogContent>
    </Dialog>
  );
}
