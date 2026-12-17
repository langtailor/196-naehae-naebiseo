import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import art from "@/assets/persona-services.webp";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { PwaLesson } from "./pwa-lesson";

const services = [
  { title: "사주팔자", description: "생년월일시 기반 운세 해석", href: "/persona/saju" },
  { title: "성격 유형 검사", description: "설문 기반 성격 분류" },
  { title: "AI 타로", description: "카드 추첨 및 상징 해석" },
  { title: "AI 궁합", description: "두 사람의 유형과 관계 분석" },
  { title: "꿈 해몽", description: "꿈의 내용을 자연어로 해석" },
  { title: "수비학", description: "생년월일 기반 숫자 계산" },
  { title: "별자리 운세", description: "생일 기반 별자리 해석" },
  { title: "직업 유형 검사", description: "흥미와 관심사 기반 유형 탐색" },
  { title: "AI 성격 탐색", description: "질문과 답변을 통한 자기 탐색" },
];

export default function PersonaPage() {
  return (
    <main className="mx-auto min-h-(--content-min-height) w-[calc(100%-2rem)] max-w-[70rem] pb-16">
      <DetailBreadcrumb title="Persona" />
      <header className="mb-7 mt-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Persona</h1>
        <p className="mt-2 text-muted-foreground">사주팔자로 시작하는 AI 자기 탐색</p>
      </header>
      <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ title, description, href }, i) => {
          const card = (
            <>
              <div aria-hidden="true" className="aspect-[3/2] rounded-2xl bg-muted transition-transform motion-safe:group-hover:-translate-y-1"
                style={{ backgroundImage: `url(${art.src})`, backgroundSize: "301% 301%",
                  backgroundPosition: `${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%` }} />
              <div className="mt-3 flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold">{title}</h2>
                {href ? <span className="flex items-center gap-1 rounded-full bg-foreground px-3 py-1 text-xs text-background">시작하기 <ArrowUpRight size={14} /></span>
                  : <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">준비 중</span>}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </>
          );
          return <li key={title}>{href ? <Link className="group block rounded-2xl focus-visible:outline-offset-4" href={href}>{card}</Link> : card}</li>;
        })}
      </ul>
      <details className="mt-10 space-y-4 rounded-2xl border p-5 text-sm leading-6">
        <summary className="cursor-pointer font-semibold">Persona 홈 화면에 설치하기</summary>
        <PwaLesson />
      </details>
    </main>
  );
}
