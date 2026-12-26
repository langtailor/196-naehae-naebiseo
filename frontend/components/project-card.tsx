import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export const cardActionClass = "mt-auto flex cursor-pointer items-center gap-2 pt-6 text-[13px] font-semibold underline underline-offset-2 after:absolute after:inset-0";

export function CardActionLabel({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ArrowRight aria-hidden="true" className="size-3.5 transition-transform motion-safe:group-hover:translate-x-1" />
    </>
  );
}

type ProjectCardProps = {
  title: string;
  category: string;
  source?: string;
  award?: ReactNode;
  description: string;
  team?: string;
  tags: string[];
  visual: ReactNode;
  children: ReactNode;
};

export function ProjectCard({
  title, category, source = "실습 프로젝트", award, description, team, tags, visual, children,
}: ProjectCardProps) {
  return (
    <article
      className="group relative flex min-h-[512px] w-full max-w-[397px] flex-col overflow-hidden rounded-2xl bg-white text-left text-[#171717] transition duration-200 hover:bg-[#ededed] hover:shadow-lg focus-within:ring-2 focus-within:ring-ring motion-safe:hover:-translate-y-1"
    >
      {visual}
      <div className="flex flex-1 flex-col items-start px-[18px] pt-2 pb-6">
        <div className="flex h-12 items-center self-center gap-3 text-[11px]">
          <span className="font-bold">{category}</span>
          <span aria-hidden="true">·</span>
          <span className="text-neutral-500">{source}</span>
        </div>
        <h3 className="self-center text-center text-lg font-bold tracking-tight text-balance break-keep">{title}</h3>
        {award}
        <p className="mt-2 text-[13px] leading-[22px] break-keep text-neutral-500">{description}</p>
        {team && <p className="mt-2 text-[11px] text-neutral-500">직접 기획·구현 · {team}</p>}
        <ul className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
          {tags.map((tag) => (
            <li key={tag} className="rounded bg-[#f7f7f7] px-2 py-1">{tag}</li>
          ))}
        </ul>
        {children}
      </div>
    </article>
  );
}
