import { AdminGuard } from "@/components/admin-guard";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { PromptBoard } from "./prompt-board";

export default function AdminGameDevPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard>
        <DetailBreadcrumb title="게임개발실" parent={{ href: "/admin", title: "관리자 모드" }} />
        <section
          aria-labelledby="admin-game-dev-title"
          className="min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5"
        >
          <PromptBoard />
        </section>
      </AdminGuard>
    </main>
  );
}
