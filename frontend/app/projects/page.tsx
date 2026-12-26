import Link from "next/link";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { ProjectCards } from "@/components/project-cards";
import { SectionHeading } from "@/components/section-heading";
import { teacherImage } from "@/lib/about-projects";

export const metadata = { title: "실습 프로젝트 · Naebiseo" };

export default function ProjectsPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1240px] pb-16 break-keep">
      <DetailBreadcrumb title="실습 프로젝트" />
      <SectionHeading id="lead-projects-title" image={teacherImage} height={747} title="강사가 직접 만든 리드 프로젝트">
        Taylor가 강의 중 직접 만들고 시연한 교육용 프로젝트입니다.<br />
        <Link href="/student-projects" className="font-medium text-foreground underline underline-offset-4">수강생 프로젝트</Link>에서는 수강생이 직접 기획하고 구현한 결과물을 볼 수 있습니다.
      </SectionHeading>
      <ProjectCards />
    </main>
  );
}
