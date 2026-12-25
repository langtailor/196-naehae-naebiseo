import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPopover, toolMenus } from "@/components/office-popover";
import hero from "@/public/logo/langkeep_education_hero.png";

export const metadata = { title: "내비서 소개 · Naebiseo" };

export default function AboutPage() {
  return (
    <main className="mx-auto flex w-[calc(100%-2rem)] max-w-[70rem] flex-1 flex-col py-6 font-sans sm:py-8">
      <section className="flex flex-1 flex-col items-center justify-center pt-3 pb-12 text-center sm:pt-4 sm:pb-16">
        {/* Show only the illustrated cards between the original image's two text blocks. */}
        <div className="relative aspect-[2.8] w-[calc(100%+1rem)] max-w-[48rem] overflow-hidden">
          <Image
            src={hero}
            alt=""
            preload
            sizes="(min-width: 784px) 1152px, calc(150vw - 24px)"
            className="absolute -top-[42%] -left-[23.25%] h-auto w-[150%] max-w-none"
          />
        </div>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">내비서 소개</h1>
        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          {Object.values(toolMenus).map(menu => (
            <div key={menu.id}>
              <Button type="button" popoverTarget={menu.id} aria-haspopup="dialog" className="h-11 w-full cursor-pointer rounded-xl px-5">
                {menu.name} <ArrowRight aria-hidden />
              </Button>
              <ToolPopover menu={menu} />
            </div>
          ))}
        </div>
      </section>
      <Link href="/" className="text-center text-sm font-semibold text-primary hover:underline">라운지로 돌아가기</Link>
    </main>
  );
}
