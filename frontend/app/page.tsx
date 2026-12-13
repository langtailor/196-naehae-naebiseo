import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
          <Link
            href="/titanic"
            className="group mx-auto mt-12 flex min-h-[512px] w-full max-w-[397px] flex-col overflow-hidden rounded-[14px] bg-white text-left text-[#171717] transition duration-200 hover:bg-[#ededed] hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-1 lg:ml-0"
          >
            <div className="bg-white transition-colors duration-200 group-hover:bg-[#eaeaea]">
              <Image
                src="/images/타이타닉/titanic-line-art.webp"
                alt=""
                width={880}
                height={495}
                sizes="(max-width: 429px) calc(100vw - 32px), 397px"
                className="w-full mix-blend-multiply grayscale"
              />
            </div>
            <div className="flex flex-1 flex-col items-start px-[18px] pt-2 pb-6">
              <div className="flex items-center self-center gap-3 text-[11px]">
                <Image src="/images/타이타닉/titanic-icon.png" alt="" width={48} height={48} className="-mx-3" />
                <span className="font-bold">머신러닝</span>
                <span className="text-neutral-500">실습 프로젝트</span>
              </div>
              <h3 className="self-center text-lg font-bold tracking-tight">타이타닉 전략패턴</h3>
              <p className="mt-2 text-[13px] leading-[22px] break-keep text-neutral-500">
                타이타닉 승객의 정보를 바꿔 생존 여부를 모의 예측하고, 머신러닝 모델별 정확도를 비교해 보세요.
              </p>
              <ul className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                {["승객 데이터", "생존 예측", "모델 비교"].map((tag) => (
                  <li key={tag} className="rounded bg-[#f7f7f7] px-2 py-1">{tag}</li>
                ))}
              </ul>
              <span className="mt-auto flex items-center gap-2 pt-6 text-[13px] font-semibold underline underline-offset-2">
                프로젝트 상세보기
                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform motion-safe:group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </section>
        <MemberChat />
      </main>
      <HomeFooter />
    </div>
  );
}
