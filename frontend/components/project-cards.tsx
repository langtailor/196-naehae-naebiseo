import Image from "next/image";
import Link from "next/link";
import robot from "@/assets/lab-android.webp";
import { ProjectCard, cardActionClass, CardActionLabel } from "./project-card";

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
    icon: "/images/seoul-data/CCTV.png",
    description: "서울시 자치구별 범죄 발생 현황과 경찰서별 검거 지표를 분석하고, Folium으로 지도에 시각화해 보세요.",
    tags: ["Python", "Folium", "공공데이터"],
    href: "/seoul-cctv",
  },
  {
    title: "AI는 나에 대해 얼마나 알 수 있을까?",
    category: "규칙 기반 AI",
    image: "/images/사주한입/saju-line-art.webp",
    icon: "/images/사주한입/사주-아이콘.png",
    description: "사주팔자부터 성격 유형, 타로, 궁합까지 다양한 알고리즘과 생성형 AI를 결합해 나를 탐색해 보세요.",
    tags: ["Rule Engine", "Gemini API", "PWA"],
    href: "/persona",
  },
  {
    title: "질문을 바꾸면 로컬 LLM의 답도 달라질까?",
    category: "생성형 AI",
    image: "/images/persona/09-self-discovery.webp",
    icon: robot,
    description: "로컬 언어 모델에 같은 질문을 해 보세요. 답변의 길이나 독자를 지정했을 때 설명이 어떻게 달라지는지 비교해 보세요.",
    tags: ["로컬 LLM", "프롬프트", "답변 비교"],
    href: "/local-llm",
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
                  className={`absolute bottom-0 left-0 w-20 translate-y-1/2 min-[375px]:w-[104px] drop-shadow-sm ${project.href === "/seoul-cctv" ? "scale-[0.67]" : ""} ${project.href === "/local-llm" ? "aspect-square scale-[0.58] object-contain" : ""}`}
                />
              )}
            </div>
          }
        >
          <Link href={project.href} className={cardActionClass} aria-label={`${project.title} 프로젝트 상세보기`}>
            <CardActionLabel>프로젝트 상세보기</CardActionLabel>
          </Link>
        </ProjectCard>
      ))}
    </div>
  );
}
