import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPopover, toolMenus } from "@/components/office-popover";
import { ProjectCards } from "@/components/project-cards";
import hero from "@/public/logo/langkeep_education_hero.png";

export default function HomePage() {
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
          등록한 이메일로 <Link href="/login" className="font-medium underline underline-offset-4">로그인</Link>해 강의실에서 팀 프로젝트를 진행하세요.<br />
          처음 접속할 때는 이메일로 받은 초기 비밀번호와 인증 코드가 필요합니다.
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
    </main>
  );
}
