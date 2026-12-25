import Link from "next/link";
import { AgentOffice } from "@/components/agent-office";

export const metadata = { title: "에이전트 라운지 · Naebiseo" };

export default function HomePage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[84rem] py-4">
      <AgentOffice lounge />
      <section aria-labelledby="lounge-intro" className="flex flex-col items-center pb-12 text-center sm:pb-16">
        <h2 id="lounge-intro" className="mt-5 text-[clamp(2rem,10vw,5rem)] leading-tight font-bold tracking-[-0.04em]">
          내비서 AI 에이전트
        </h2>
        <p className="mt-5 text-base font-semibold text-balance break-keep sm:text-xl">
          랭테일러가 운영하는 교육용 AI 실습 공간입니다.
        </p>
        <p className="mt-3 max-w-[24em] text-sm leading-relaxed text-balance break-keep text-foreground/80 sm:max-w-none sm:text-base">
          라운지에서 AI 도구와 <Link href="/projects" className="font-medium underline underline-offset-4">실습 프로젝트</Link>를 자유롭게 둘러보세요.<br />
          수강생은 등록한 이메일로 <Link href="/login" className="font-medium underline underline-offset-4">로그인</Link>해 강의실에서 팀 프로젝트를 진행하세요.
        </p>
      </section>
    </main>
  );
}
