import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { teacherImage } from "@/lib/about-projects";

export function SectionHeading({ as: Heading = "h2", id, image, height, title, children }: { as?: "h1" | "h2"; id: string; image: string; height: number; title: string; children: ReactNode }) {
  return (
    <div className="grid items-center justify-items-center gap-4 text-center text-balance md:grid-cols-[minmax(114px,1fr)_auto_minmax(114px,1fr)] md:gap-6">
      <Image src={image} alt="" width={560} height={height} unoptimized className="h-20 w-auto md:h-[123px] md:justify-self-end" />
      <div>
        <Heading id={id} className="text-2xl font-bold tracking-tight md:text-[34px] md:leading-tight">{title}</Heading>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

export function LeadProjectsHeading({ as }: { as?: "h1" | "h2" }) {
  return (
    <SectionHeading as={as} id="lead-projects-title" image={teacherImage} height={747} title="강사가 직접 만든 리드 프로젝트">
      Taylor가 강의 중 직접 만들고 시연한 교육용 프로젝트입니다.<br />
      <Link href="/student-projects" className="font-medium text-foreground underline underline-offset-4">수강생 프로젝트</Link>에서는 수강생이 직접 기획하고 구현한 결과물을 볼 수 있습니다.
    </SectionHeading>
  );
}
