"use client";

import Link from "next/link";
import { Settings2 } from "lucide-react";
import { useAppStore } from "@/lib/store";

export function ManagementLink() {
  const role = useAppStore(state => state.role);
  return role === "admin" && (
    <Link href="/admin/persona" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
      <Settings2 size={16} /> 페르소나 관리
    </Link>
  );
}
