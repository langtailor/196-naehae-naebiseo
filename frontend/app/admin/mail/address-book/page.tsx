import { AdminGuard } from "@/components/admin-guard";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";
import { AddressBook } from "./address-book";

export default function AdminAddressBookPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard>
        <DetailBreadcrumb title="주소록" parent={{ href: "/admin/mail", title: "메일 관리" }} />
        <section
          aria-labelledby="admin-address-book-title"
          className="min-h-(--content-min-height) rounded-2xl border border-border bg-card p-4 text-foreground sm:p-5"
        >
          <AddressBook />
        </section>
      </AdminGuard>
    </main>
  );
}
