import { AdminGuard } from "@/components/admin-guard";

export default function AdminPage() {
  return (
    <main className="grid flex-1 place-items-center p-5">
      <AdminGuard />
      <h1 className="text-center text-4xl font-bold sm:text-6xl">관리자 모드</h1>
    </main>
  );
}
