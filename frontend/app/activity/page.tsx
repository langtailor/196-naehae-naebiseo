import { ActivityList } from "@/components/activity-list";
import { CourseCarousel } from "@/components/course-carousel";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export const metadata = {
  title: "Activity · Naebiseo",
  description: "AI 교육·연구와 현장 개발 경험을 기간별로 소개합니다.",
};

export default function ActivityPage() {
  return (
    <main className="mx-auto w-[calc(100%-2.5rem)] max-w-[1120px] flex-1 pb-16 break-keep">
      <DetailBreadcrumb title="Activity" />
      <h1 lang="en" className="text-3xl font-bold tracking-tight md:text-[40px] md:leading-tight">Activity</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">개발·교육 히스토리 — AI 교육·연구와 현장 개발 경험을 기간별로 소개합니다.</p>
      <CourseCarousel />
      <ActivityList />
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        기관별 활동과 개별 교육과정을 함께 소개하며, 같은 기간에 함께 수행한 활동은 병행으로 표시합니다.
      </p>
    </main>
  );
}
