import { AdminGuard } from "@/components/admin-guard";
import { AgentOffice } from "@/components/agent-office";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export default function DemoPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard demo>
        <DetailBreadcrumb title="데모 모드" />
        <p className="mb-4 text-sm text-muted-foreground">캐릭터나 공간을 선택해 랭패밀리 담당자를 만나보세요. 메일 발송은 관리자만 사용할 수 있습니다.</p>
        <AgentOffice demo />
      </AdminGuard>
    </main>
  );
}
