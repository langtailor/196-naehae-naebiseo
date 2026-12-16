"use client";

import { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type ProjectStep = { id: string; number: string; title: string };

type ProjectHeroProps<T extends ProjectStep> = {
  image: StaticImageData;
  alt: string;
  name: string;
  contentsId: string;
  groups: { title: string; steps: readonly T[] }[];
  current: T;
  onSelect: (step: T) => void;
  disabledStep?: { id: T["id"]; suffix: string };
};

export function ProjectHero<T extends ProjectStep>({
  image, alt, name, contentsId, groups, current, onSelect, disabledStep,
}: ProjectHeroProps<T>) {
  const [open, setOpen] = useState(false);
  const Icon = open ? X : Menu;

  return (
    <div>
      <Image
        src={image}
        alt={alt}
        priority
        className="block h-auto w-full rounded-2xl"
      />
      <div className="mt-3 flex justify-end">
        <Button
          type="button"
          aria-expanded={open}
          aria-controls={contentsId}
          onClick={() => setOpen(!open)}
          className="h-[42px] cursor-pointer rounded-2xl bg-foreground px-4 text-[13px] font-semibold text-background hover:bg-foreground/85"
        >
          <Icon aria-hidden="true" />
          {open ? "목차 닫기" : "목차 보기"}
        </Button>
      </div>
      <nav
        id={contentsId}
        aria-label={`${name} 목차`}
        hidden={!open}
        className="mt-3 scroll-mt-44 rounded-2xl border border-border bg-white p-4 dark:bg-[#2e2e2e]"
      >
        <div className={`grid grid-cols-1 gap-4 ${groups.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>
          {groups.map(({ title, steps }) => (
            <div key={title}>
              <p className="mb-2 px-2 text-sm font-semibold">{title}</p>
              <ol>
                {steps.map((step) => (
                  <li key={step.number}>
                    <button
                      type="button"
                      aria-current={current.id === step.id ? "step" : undefined}
                      aria-controls={step.id === disabledStep?.id ? undefined : step.id}
                      disabled={step.id === disabledStep?.id}
                      onClick={() => onSelect(step)}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl disabled:cursor-default disabled:opacity-50 px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground aria-[current=step]:bg-neutral-200 aria-[current=step]:font-semibold aria-[current=step]:text-foreground sm:min-h-10 dark:hover:bg-neutral-700 dark:aria-[current=step]:bg-neutral-600"
                    >
                      <span className="tabular-nums">{step.number}</span>
                      {step.title}{step.id === disabledStep?.id && disabledStep.suffix}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
