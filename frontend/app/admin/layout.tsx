import { requireSession } from "@/lib/require-session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSession(true);
  return children;
}
