import type { ReactNode } from "react";
import Image from "next/image";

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
