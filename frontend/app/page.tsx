import Image from "next/image";
import Link from "next/link";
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
          <div className="mt-12 grid justify-items-center gap-10 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/titanic"
              className="group flex w-60 flex-col items-center rounded-2xl px-2.5 pb-4 transition duration-200 hover:bg-background hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-1 dark:hover:bg-white/5"
            >
              <h3 className="flex items-center text-base font-bold group-hover:text-primary">
                <Image src="/images/타이타닉/titanic-icon.png" alt="" width={72} height={72} />
                타이타닉 전략패턴
              </h3>
              <Image
                src="/images/타이타닉/titanic-line-art.webp"
                alt=""
                width={220}
                height={124}
                className="rounded-lg grayscale"
              />
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                타이타닉 승객의 생존 여부 예측<br />
                머신러닝 모델별 정확도 비교
              </p>
            </Link>
          </div>
        </section>
        <MemberChat />
      </main>
      <HomeFooter />
    </div>
  );
}
