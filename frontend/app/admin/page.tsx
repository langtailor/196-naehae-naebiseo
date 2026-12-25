import { AdminGuard } from "@/components/admin-guard";
import { AgentLounge } from "@/components/agent-lounge";

export default function AdminPage() {
  return (
    <AdminGuard>
      <AgentLounge />
    </AdminGuard>
  );
}
