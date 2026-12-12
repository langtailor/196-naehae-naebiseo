import { MemberChat } from "@/components/chat";

export default function HomePage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] py-6 font-sans sm:py-8">
      <div
        aria-hidden="true"
        className="aspect-[9/1] min-h-16 rounded-2xl border border-border bg-card text-border"
        style={{
          backgroundImage: "linear-gradient(to top right, transparent calc(50% - .5px), currentColor 50%, transparent calc(50% + .5px)), linear-gradient(to bottom right, transparent calc(50% - .5px), currentColor 50%, transparent calc(50% + .5px))",
        }}
      />
      <MemberChat />
    </main>
  );
}
