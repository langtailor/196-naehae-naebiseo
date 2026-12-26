import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { ProjectCards } from "@/components/project-cards";
import { LeadProjectsHeading } from "@/components/section-heading";

export const metadata = { title: "실습 프로젝트 · Naebiseo" };

export default function ProjectsPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1240px] pb-16 break-keep">
      <DetailBreadcrumb title="실습 프로젝트" />
      <LeadProjectsHeading as="h1" />
      <ProjectCards />
    </main>
  );
}
