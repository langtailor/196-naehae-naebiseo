import { AgentOffice } from "@/components/agent-office";

export const metadata = { title: "에이전트 라운지 · Naebiseo" };

export default function HomePage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[84rem] py-4">
      <AgentOffice lounge />
    </main>
  );
}
