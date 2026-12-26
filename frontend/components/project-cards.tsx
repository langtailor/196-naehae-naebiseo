"use client";

import Image from "next/image";
import Link from "next/link";
import { langkeepUrl, leadProjects } from "@/lib/about-projects";
import { projects } from "@/lib/projects";
import { ProjectBrowser } from "./project-browser";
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
        unoptimized={src.startsWith("https://")}
        sizes="(max-width: 429px) 100vw, 448px"
        className={fullCard
          ? "aspect-[1122/568] w-[108%] max-w-none shrink-0 object-cover object-top"
          : "aspect-video w-full object-cover"}
      />
    </div>
  );
}

const allProjects = [
  ...projects.map(project => ({ ...project, source: "실습 프로젝트" })),
  ...leadProjects.map(({ title, subtitle, detail, description, path, image }) => ({
    name: title, title, category: subtitle, source: "리드 프로젝트", image, icon: undefined, description,
    tags: detail.split(/ [×·] /), href: `${langkeepUrl}${path}`,
  })),
];

export function ProjectCards() {
  return (
    <ProjectBrowser
      items={allProjects}
      searchText={({ name, title, category, source, description, tags }) => [name, title, category, source, description, ...tags].join(" ")}
      renderCard={({ name, image, icon, href, ...project }) => (
        <ProjectCard
          key={name}
          {...project}
          visual={
            <div className="relative bg-white transition-colors duration-200 group-hover:bg-[#eaeaea]">
              <div className="mix-blend-multiply grayscale">
                <ProjectImage src={image} />
              </div>
              {icon && (
                <Image
                  src={icon}
                  alt=""
                  width={104}
                  height={104}
                  className={`absolute bottom-0 left-0 w-20 translate-y-1/2 min-[375px]:w-[104px] drop-shadow-sm ${href === "/seoul-cctv" ? "scale-[0.67]" : ""} ${href === "/local-llm" ? "aspect-square scale-[0.58] object-contain" : ""}`}
                />
              )}
            </div>
          }
        >
          <Link
            href={href}
            {...(href.startsWith("https://") && { target: "_blank", rel: "noopener noreferrer" })}
            className={cardActionClass}
            aria-label={`${project.title} 프로젝트 상세보기`}
          >
            <CardActionLabel>프로젝트 상세보기</CardActionLabel>
          </Link>
        </ProjectCard>
      )}
    />
  );
}
