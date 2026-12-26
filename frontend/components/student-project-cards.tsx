"use client";

import Image from "next/image";
import { langkeepUrl, studentProjects, type StudentProject } from "@/lib/about-projects";
import { ProjectBrowser } from "./project-browser";
import { ProjectCard, cardActionClass, CardActionLabel } from "./project-card";
import { ProjectVideo } from "./project-video";

function Award({ label, path }: NonNullable<StudentProject["award"]>) {
  const className = "relative z-10 mt-2 self-center rounded-md border border-red-600 px-2.5 py-1 text-center text-xs leading-5 font-medium text-red-600";
  return path
    ? <a href={`${langkeepUrl}${path}`} target="_blank" rel="noopener noreferrer" className={`${className} hover:underline`}>{label}</a>
    : <span className={className}>{label}</span>;
}

export function StudentProjectCards() {
  return (
    <ProjectBrowser
      items={studentProjects}
      searchText={({ title, category, source, award, description, team, tags }) => [title, category, source, award?.label, description, team, ...tags].join(" ")}
      renderCard={({ path, image, youtubeId, award, ...project }) => (
        <ProjectCard
          key={path}
          {...project}
          award={award && <Award {...award} />}
          visual={
            <div className="bg-white transition-colors duration-200 group-hover:bg-[#eaeaea]">
              {youtubeId ? (
                <ProjectVideo title={project.title} image={image} youtubeId={youtubeId} />
              ) : (
                <div className="relative aspect-video">
                  <Image src={image} alt="" fill unoptimized className="object-contain mix-blend-multiply grayscale" />
                </div>
              )}
            </div>
          }
        >
          <a
            href={`${langkeepUrl}${path}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cardActionClass}
            aria-label={`${project.title} 프로젝트 상세보기`}
          >
            <CardActionLabel>프로젝트 상세보기</CardActionLabel>
          </a>
        </ProjectCard>
      )}
    />
  );
}
