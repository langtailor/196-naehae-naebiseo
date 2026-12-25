import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/projects";
import { ProjectCard, cardActionClass, CardActionLabel } from "./project-card";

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
