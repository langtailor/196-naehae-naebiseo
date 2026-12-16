import Image from "next/image";
import Link from "next/link";
import { ProjectCard, cardActionClass, CardActionLabel } from "./project-card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const projects = [
  {
    title: "내가 1912년에 타이타닉에 탑승했다면 살아남았을까?",
    category: "머신러닝",
    image: "/images/타이타닉/titanic-line-art.webp",
    icon: "/images/타이타닉/titanic-icon.png",
    description: "타이타닉 승객의 정보를 바꿔 생존 여부를 모의 예측하고, 머신러닝 모델별 정확도를 비교해 보세요.",
    tags: ["승객 데이터", "생존 예측", "모델 비교"],
    href: "/titanic",
  },
  {
    title: "내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?",
    category: "데이터 분석",
    image: "/images/seoul-cctv.png",
    description: "서울시 자치구별 범죄 발생 현황과 경찰서별 검거 지표를 분석하고, Folium으로 지도에 시각화해 보세요.",
    tags: ["Python", "Folium", "공공데이터"],
    href: "/seoul-cctv",
  },
  {
    title: "사주한입 · AI 운세 해석",
    category: "AI 자미두수",
    image: "/images/사주한입/saju-line-art.webp",
    icon: "/images/사주한입/사주-아이콘.png",
    description: "예시 생년월일시를 바꿔 12궁 명반이 어떻게 달라지는지 살펴보고, AI가 각 궁과 별의 의미를 어떻게 풀어주는지 확인해 보세요.",
    tags: ["생년월일시", "12궁 명반", "AI 해석"],
    detail: "자미두수의 12궁 명반을 읽어 보는 실습입니다. 같은 생년월일에 태어난 시간을 다르게 설정해 별의 위치와 궁별 해석을 비교해 볼 수 있도록 준비하고 있어요.",
  },
];

function ProjectImage({ src }: { src: string }) {
  // The Seoul reference includes the entire card. Show only its top illustration.
  const fullCard = src === "/images/seoul-cctv.png";
  return (
    <div className="flex aspect-video items-center justify-center overflow-hidden">
      <Image
        src={src}
        alt=""
        width={fullCard ? 1122 : 880}
        height={fullCard ? 1402 : 495}
        sizes="(max-width: 429px) 100vw, 448px"
        className={fullCard
          ? "aspect-[1122/568] w-[108%] max-w-none shrink-0 object-cover object-top"
          : "aspect-video w-full object-cover"}
      />
    </div>
  );
}

export function ProjectCards() {
  return (
    <div className="mt-12 grid justify-center gap-6 md:grid-cols-[repeat(2,minmax(0,397px))] md:justify-start lg:grid-cols-[repeat(3,minmax(0,397px))]">
      {projects.map((project) => (
        <ProjectCard
          key={project.title}
          {...project}
          visual={
            <div className="relative bg-white transition-colors duration-200 group-hover:bg-[#eaeaea]">
              <div className="mix-blend-multiply grayscale">
                <ProjectImage src={project.image} />
              </div>
              {project.icon && (
                <Image
                  src={project.icon}
                  alt=""
                  width={104}
                  height={104}
                  className="absolute bottom-0 left-0 w-20 translate-y-1/2 min-[375px]:w-[104px] drop-shadow-sm"
                />
              )}
            </div>
          }
        >
          {project.href ? (
            <Link href={project.href} className={cardActionClass} aria-label={`${project.title} 프로젝트 상세보기`}>
              <CardActionLabel>프로젝트 상세보기</CardActionLabel>
            </Link>
          ) : (
            <Dialog>
              <DialogTrigger className={cardActionClass} aria-label={`${project.title} 프로젝트 상세보기`}>
                <CardActionLabel>프로젝트 상세보기</CardActionLabel>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>{project.title}</DialogTitle>
                <div className="overflow-hidden rounded-2xl bg-white">
                  <ProjectImage src={project.image} />
                </div>
                <DialogDescription className="leading-relaxed break-keep">
                  {project.detail}
                </DialogDescription>
              </DialogContent>
            </Dialog>
          )}
        </ProjectCard>
      ))}
    </div>
  );
}
