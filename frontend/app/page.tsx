import Image from "next/image";
import { ProjectCards } from "@/components/project-cards";
import { MemberChat } from "@/components/chat";
import { HomeFooter } from "@/components/home-footer";
import hero from "@/public/logo/langkeep_education_hero.png";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto flex w-[calc(100%-2rem)] max-w-[70rem] flex-1 flex-col py-6 font-sans sm:py-8">
        <section className="flex flex-1 flex-col items-center justify-center py-12 text-center sm:py-16">
          {/* Show only the illustrated cards between the original image's two text blocks. */}
          <div className="relative aspect-[2.8] w-full max-w-[42rem] overflow-hidden">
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
          <p lang="en" className="mt-4 max-w-[24em] text-base leading-snug font-medium text-balance text-foreground/75 sm:text-wrap sm:text-lg">
            An all-in-one Model system to organize your{" "}<br className="hidden sm:block" />
            tasks, projects, goals, and notes.
          </p>
          <p className="mt-8 max-w-[24em] text-sm leading-relaxed text-balance break-keep text-foreground/80 sm:max-w-none sm:text-base">
            <strong className="mb-2 block text-base text-foreground sm:text-xl">
              오늘 부탁한 일도, 매일 챙겨야 할 일도.
            </strong>
            필요한 일은 바로 맡기고, 반복되는 일은 한 번 정해두세요.{" "}
            <br className="hidden sm:block" />
            내비서가 정해진 시간에 실행하고 결과를 알려드려요.
          </p>
        </section>
        <section aria-labelledby="features-title" className="pt-12 pb-20 text-center sm:pt-20 sm:pb-28">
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
      <HomeFooter />
    </div>
  );
}
