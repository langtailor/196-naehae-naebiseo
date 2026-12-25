import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { ProjectCards } from "@/components/project-cards";

export const metadata = { title: "실습 프로젝트 · Naebiseo" };

export default function ProjectsPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1240px] pb-16">
      <DetailBreadcrumb title="실습 프로젝트" />
      <h1 className="mt-8 text-center text-3xl font-bold tracking-tight">실습 프로젝트</h1>
      <p className="mt-3 text-center text-sm text-muted-foreground">주제를 선택하고 예시 데이터로 실습을 시작해 보세요.</p>
      <ProjectCards />
    </main>
  );
}
