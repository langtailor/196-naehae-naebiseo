import { HomeFooter } from "@/components/home-footer";
import { MemberChat } from "@/components/chat";

export default function HomePage() {
  return (
    <div className="flex min-h-[calc(100svh-4.125rem)] flex-col">
      <main className="mx-auto flex-1 w-[calc(100%-2rem)] max-w-[70rem] py-6 font-sans sm:py-8">
        <div
          aria-hidden="true"
          className="aspect-[9/1] min-h-16 w-full rounded-2xl border border-border bg-card text-border"
          style={{
            backgroundImage: "linear-gradient(to top right, transparent calc(50% - .5px), currentColor 50%, transparent calc(50% + .5px)), linear-gradient(to bottom right, transparent calc(50% - .5px), currentColor 50%, transparent calc(50% + .5px))",
          }}
        />
        <MemberChat />
      </main>
      <HomeFooter />
    </div>
  );
}
