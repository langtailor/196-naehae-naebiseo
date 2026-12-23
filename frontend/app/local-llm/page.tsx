import { MemberChat } from "@/components/chat";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export const metadata = { title: "로컬 LLM · 내비서" };

export default function LocalLlmPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-8">
      <DetailBreadcrumb title="로컬 LLM" />
      <h1 className="sr-only">로컬 LLM 채팅</h1>
      <MemberChat />
    </main>
  );
}
