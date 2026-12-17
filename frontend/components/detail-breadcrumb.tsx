import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function DetailBreadcrumb({ title, parent }: { title: string; parent?: { title: string; href: string } }) {
  return (
    <nav aria-label="현재 위치" className="my-4 flex items-center gap-1.5 text-xs text-muted-foreground">
      <Link href="/" className="shrink-0 font-medium hover:text-foreground hover:underline">
        홈
      </Link>
      <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
      {parent && (<>
        <Link href={parent.href} className="hover:text-foreground hover:underline">{parent.title}</Link>
        <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
      </>)}
      <span aria-current="page" className="truncate font-medium text-foreground">
        {title}
      </span>
    </nav>
  );
}
