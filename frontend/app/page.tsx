import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SeoulClock } from "@/components/seoul-clock";
import { Button } from "@/components/ui/button";
import { ProjectCards } from "@/components/project-cards";
import { MemberChat } from "@/components/chat";
import hero from "@/public/logo/langkeep_education_hero.png";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-[calc(100%-2rem)] max-w-[70rem] flex-1 flex-col py-6 font-sans sm:py-8">
      <section className="flex flex-1 flex-col items-center justify-center pt-3 pb-12 text-center sm:pt-4 sm:pb-16">
        <SeoulClock />
        {/* Show only the illustrated cards between the original image's two text blocks. */}
        <div className="relative mt-5 aspect-[2.8] w-full max-w-[42rem] overflow-hidden">
          <Image
            src={hero}
            alt=""
            preload
            sizes="(min-width: 704px) 1008px, 150vw"
            className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none"
          />
        </div>
        <h1 className="mt-5 text-[clamp(2rem,9vw,4.5rem)] leading-tight font-bold tracking-[-0.04em]">
          내비서 AI 에이전트
        </h1>
        <p className="mt-5 text-base font-semibold text-balance break-keep sm:text-xl">
          랭테일러가 운영하는 교육용 콘셉트 에이전트입니다.
        </p>
        <p className="mt-3 max-w-[24em] text-sm leading-relaxed text-balance break-keep text-foreground/80 sm:max-w-none sm:text-base">
          누구나 로그인 없이 데모 데이터로 구성된 관리자 화면을 둘러볼 수 있어요.<br />
          실습 중에는 메일 발송 등 실제 업무가 실행되지 않습니다.
        </p>
        <Button asChild className="mt-6 h-11 rounded-xl px-5">
          <Link href="/demo">관리자 데모 둘러보기 <ArrowRight aria-hidden /></Link>
        </Button>
      </section>
      <section aria-labelledby="features-title" className="pt-12 pb-20 text-center sm:pt-20 sm:pb-28 lg:w-[calc(100vw-3rem)] lg:max-w-[1240px] lg:self-center">
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
          <Image
            src="/images/타이타닉/eab7c-teaching-taylor.webp"
            alt=""
            width={96}
            height={128}
            className="w-20 sm:w-24"
          />
          <div className="break-keep">
            <h2 id="features-title" className="text-2xl font-bold tracking-tight sm:text-4xl">
              내비서가 할 수 있는 일
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              내비서의 기능을 직접 체험해 보세요.<br />
              카드를 선택하면 예시 데이터로 바로 시작할 수 있어요.
            </p>
          </div>
        </div>
        <ProjectCards />
      </section>
      <MemberChat />
    </main>
  );
}
