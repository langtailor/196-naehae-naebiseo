import Image from "next/image";
import { Sparkle } from "lucide-react";
import { MemberChat } from "@/components/chat";
import { HomeFooter } from "@/components/home-footer";
import hero from "@/public/logo/langkeep_education_hero.png";

export default function HomePage() {
  return (
    <div className="flex min-h-[calc(100svh-4.125rem)] flex-col">
      <main className="mx-auto flex w-[calc(100%-2rem)] max-w-[70rem] flex-1 flex-col py-6 font-sans sm:py-8">
        <section lang="en" className="flex flex-1 flex-col items-center justify-center py-12 text-center sm:py-16">
          {/* Show only the illustrated cards between the original image's two text blocks. */}
          <div className="relative aspect-[2.8] w-full max-w-[42rem] overflow-hidden">
            <Image
              src={hero}
              alt=""
              preload
              sizes="(min-width: 704px) 1008px, 150vw"
              className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none"
            />
          </div>
          <h1 className="mt-5 flex items-center gap-3 text-5xl font-bold tracking-[-0.02em] sm:gap-5 sm:text-7xl">
            <Sparkle aria-hidden="true" className="size-4 fill-current text-amber-500 sm:size-5" />
            Neabiseo
            <Sparkle aria-hidden="true" className="size-4 fill-current text-amber-500 sm:size-5" />
          </h1>
          <p className="mt-4 max-w-[24em] text-base leading-snug font-medium text-balance text-foreground/75 sm:text-wrap sm:text-lg">
            An all-in-one Model system to organize your{" "}<br className="hidden sm:block" />
            tasks, projects, goals, and notes.
          </p>
        </section>
        <MemberChat />
      </main>
      <HomeFooter />
    </div>
  );
}
