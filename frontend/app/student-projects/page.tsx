import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { SectionHeading } from "@/components/section-heading";
import { StudentProjectCards } from "@/components/student-project-cards";
import { studentImage } from "@/lib/about-projects";

export const metadata = { title: "수강생 프로젝트 · Naebiseo" };

export default function StudentProjectsPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[1240px] pb-16 break-keep">
      <DetailBreadcrumb title="수강생 프로젝트" />
      <SectionHeading id="student-projects-title" image={studentImage} height={613} title="수강생이 직접 기획하고 구현한 프로젝트">
        무엇을 만들었는지 보고, 우리 업무에 적용할 구조와 검토할 조건을 찾아보세요.
      </SectionHeading>
      <StudentProjectCards />
      <p className="mt-10 text-center text-xs leading-relaxed text-muted-foreground">
        적용 아이디어는 검토의 출발점입니다. 공개·더미 데이터로 배우고, 실제 데이터는 보안 검토 후 자기 환경에서 연결합니다.
      </p>
    </main>
  );
}
