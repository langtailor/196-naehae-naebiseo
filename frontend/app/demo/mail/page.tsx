import { demoMessages } from "./messages";
import { AdminGuard } from "@/components/admin-guard";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { MailBoard } from "../../admin/mail/mail-board";

export default function DemoMailPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard demo>
        <DetailBreadcrumb title="메일 관리" parent={{ href: "/demo", title: "데모 모드" }} />
        <section
          aria-labelledby="admin-mail-title"
          className="min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5"
        >
          <MailBoard demo mails={demoMessages} />
        </section>
      </AdminGuard>
    </main>
  );
}
