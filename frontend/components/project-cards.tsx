import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const projects = [
  {
    title: "타이타닉 전략패턴",
    category: "머신러닝",
    image: "/images/타이타닉/titanic-line-art.webp",
    icon: "/images/타이타닉/titanic-icon.png",
    description: "타이타닉 승객의 정보를 바꿔 생존 여부를 모의 예측하고, 머신러닝 모델별 정확도를 비교해 보세요.",
    tags: ["승객 데이터", "생존 예측", "모델 비교"],
    href: "/titanic",
  },
  {
    title: "사주한입 · AI 운세 해석",
    category: "AI 자미두수",
    featuredIcon: true,
    image: "/images/사주한입/saju-line-art.webp",
    icon: "/images/사주한입/사주-아이콘.png",
    description: "예시 생년월일시를 바꿔 12궁 명반이 어떻게 달라지는지 살펴보고, AI가 각 궁과 별의 의미를 어떻게 풀어주는지 확인해 보세요.",
    tags: ["생년월일시", "12궁 명반", "AI 해석"],
  },
];

const actionClass = "mt-auto flex cursor-pointer items-center gap-2 pt-6 text-[13px] font-semibold underline underline-offset-2 after:absolute after:inset-0";

const actionLabel = (
  <>
    프로젝트 상세보기
    <ArrowRight aria-hidden="true" className="size-3.5 transition-transform motion-safe:group-hover:translate-x-1" />
  </>
);

export function ProjectCards() {
  return (
    <div className="mt-12 grid justify-center gap-6 md:grid-cols-[repeat(2,minmax(0,397px))] md:justify-start">
      {projects.map((project) => (
        <article
          key={project.title}
          className="group relative flex min-h-[512px] w-full max-w-[397px] flex-col overflow-hidden rounded-[14px] bg-white text-left text-[#171717] transition duration-200 hover:bg-[#ededed] hover:shadow-lg focus-within:ring-2 focus-within:ring-ring motion-safe:hover:-translate-y-1"
        >
          <div className="relative bg-white transition-colors duration-200 group-hover:bg-[#eaeaea]">
            <Image
              src={project.image}
              alt=""
              width={880}
              height={495}
              sizes="(max-width: 429px) calc(100vw - 32px), 397px"
              className="aspect-video w-full object-cover mix-blend-multiply grayscale"
            />
            {project.featuredIcon && (
              <Image
                src={project.icon}
                alt=""
                width={104}
                height={104}
                className="absolute bottom-0 left-0 w-20 translate-y-1/2 min-[375px]:w-[104px] drop-shadow-sm"
              />
            )}
          </div>
          <div className="flex flex-1 flex-col items-start px-[18px] pt-2 pb-6">
            <div className="flex h-12 items-center self-center gap-3 text-[11px]">
              {!project.featuredIcon && (
                <Image src={project.icon} alt="" width={48} height={48} className="-mx-3" />
              )}
              <span className="font-bold">{project.category}</span>
              {project.featuredIcon && <span aria-hidden="true">·</span>}
              <span className="text-neutral-500">실습 프로젝트</span>
            </div>
            <h3 className="self-center text-lg font-bold tracking-tight">{project.title}</h3>
            <p className="mt-2 text-[13px] leading-[22px] break-keep text-neutral-500">{project.description}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
              {project.tags.map((tag) => (
                <li key={tag} className="rounded bg-[#f7f7f7] px-2 py-1">{tag}</li>
              ))}
            </ul>
            {project.href ? (
              <Link href={project.href} className={actionClass} aria-label={`${project.title} 프로젝트 상세보기`}>
                {actionLabel}
              </Link>
            ) : (
              <Dialog>
                <DialogTrigger className={actionClass} aria-label={`${project.title} 프로젝트 상세보기`}>
                  {actionLabel}
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle>{project.title}</DialogTitle>
                  <Image src={project.image} alt="" width={880} height={495} className="rounded-lg" />
                  <DialogDescription className="leading-relaxed break-keep">
                    자미두수의 12궁 명반을 읽어 보는 실습입니다. 같은 생년월일에 태어난 시간을 다르게 설정해 별의 위치와 궁별 해석을 비교해 볼 수 있도록 준비하고 있어요.
                  </DialogDescription>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
