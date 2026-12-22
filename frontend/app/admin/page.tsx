import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminGuard } from "@/components/admin-guard";
import { AgentOffice } from "@/components/agent-office";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

export default function AdminPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard>
        <div className="flex items-center justify-between">
          <DetailBreadcrumb title="관리자 모드" />
          <Button asChild size="sm" variant="outline">
            <Link href="/classroom"><GraduationCap />강의실 이동</Link>
          </Button>
        </div>
        <AgentOffice />
      </AdminGuard>
    </main>
  );
}
