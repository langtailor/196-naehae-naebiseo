import { AdminGuard } from "@/components/admin-guard";
import { AgentOffice } from "@/components/agent-office";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export default function AdminPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[84rem] pb-6">
      <AdminGuard>
        <DetailBreadcrumb title="관리자 모드" />
        <AgentOffice />
      </AdminGuard>
    </main>
  );
}
