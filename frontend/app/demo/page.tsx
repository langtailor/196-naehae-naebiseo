import { AdminGuard } from "@/components/admin-guard";
import { AgentOffice } from "@/components/agent-office";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export default function DemoPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard demo>
        <DetailBreadcrumb title="데모 모드" />
        <AgentOffice demo />
      </AdminGuard>
    </main>
  );
}
