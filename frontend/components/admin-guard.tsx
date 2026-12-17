"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function AdminGuard() {
  const router = useRouter();

  useEffect(() => {
    // 백엔드가 로그인 쿠키를 확인해 주지 않으면 로그인 화면으로 보낸다.
    api<{ email: string }>("/auth/me").catch(() => router.replace("/login"));
  }, [router]);

  return null;
}
