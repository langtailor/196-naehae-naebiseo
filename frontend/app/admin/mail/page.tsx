import { AdminGuard } from "@/components/admin-guard";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { MailBoard } from "./mail-board";

export default function AdminMailPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard>
        <DetailBreadcrumb title="메일 관리" parent={{ href: "/admin", title: "관리자 모드" }} />
        <section
          aria-labelledby="admin-mail-title"
          className="min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5"
        >
          <MailBoard />
        </section>
      </AdminGuard>
    </main>
  );
}
