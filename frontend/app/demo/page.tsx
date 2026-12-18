import { AdminGuard } from "@/components/admin-guard";
import { AgentOffice } from "@/components/agent-office";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export default function DemoPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard demo>
        <DetailBreadcrumb title="데모 모드" />
        <p className="mb-4 text-sm text-muted-foreground">데모 모드에서는 캐릭터를 둘러볼 수 있습니다. 메일 발송은 관리자만 사용할 수 있습니다.</p>
        <AgentOffice demo />
      </AdminGuard>
    </main>
  );
}
