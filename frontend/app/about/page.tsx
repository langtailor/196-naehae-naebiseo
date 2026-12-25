import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPopover, toolMenus } from "@/components/office-popover";
import hero from "@/public/logo/langkeep_education_hero.png";

export const metadata = { title: "내비서 소개 · Naebiseo" };

export default function AboutPage() {
  return (
    <main className="mx-auto flex w-[calc(100%-2rem)] max-w-[70rem] flex-1 flex-col py-6 font-sans sm:py-8">
      <section className="flex flex-1 flex-col items-center justify-center pt-3 pb-12 text-center sm:pt-4 sm:pb-16">
        {/* Show only the illustrated cards between the original image's two text blocks. */}
        <div className="relative aspect-[2.8] w-[calc(100%+1rem)] max-w-[48rem] overflow-hidden">
          <Image
            src={hero}
            alt=""
            preload
            sizes="(min-width: 784px) 1152px, calc(150vw - 24px)"
            className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none"
          />
        </div>
        <h1 className="mt-5 text-[clamp(2rem,10vw,5rem)] leading-tight font-bold tracking-[-0.04em]">
          내비서 AI 에이전트
        </h1>
        <p className="mt-5 text-base font-semibold text-balance break-keep sm:text-xl">
          랭테일러가 운영하는 교육용 AI 실습 공간입니다.
        </p>
        <p className="mt-3 max-w-[24em] text-sm leading-relaxed text-balance break-keep text-foreground/80 sm:max-w-none sm:text-base">
          라운지에서 AI 도구와 <Link href="/projects" className="font-medium underline underline-offset-4">실습 프로젝트</Link>를 자유롭게 둘러보세요.<br />
          수강생은 등록한 이메일로 <Link href="/login" className="font-medium underline underline-offset-4">로그인</Link>해 강의실에서 팀 프로젝트를 진행하세요.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          {Object.values(toolMenus).map(menu => (
            <div key={menu.id}>
              <Button type="button" popoverTarget={menu.id} aria-haspopup="dialog" className="h-11 w-full cursor-pointer rounded-xl px-5">
                {menu.name} <ArrowRight aria-hidden />
              </Button>
              <ToolPopover menu={menu} />
            </div>
          ))}
        </div>
      </section>
      <Link href="/" className="text-center text-sm font-semibold text-primary hover:underline">라운지로 돌아가기</Link>
    </main>
  );
}
