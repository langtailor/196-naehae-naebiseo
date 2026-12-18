import { AdminGuard } from "@/components/admin-guard";
import { AgentOffice } from "@/components/agent-office";

export default function DemoPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard demo>
        <AgentOffice demo />
      </AdminGuard>
    </main>
  );
}
