"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAppStore, type Session } from "@/lib/store";

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const setRole = useAppStore((state) => state.setRole);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    api<Session>("/auth/session").then(session => {
      if (!active) return;
      if (session.role !== "student" && session.role !== "admin") throw new Error("로그인이 필요합니다.");
      setRole(session.role);
      setAllowed(true);
    }).catch(() => {
      if (!active) return;
      setRole(null);
      router.replace("/login");
    });
    return () => { active = false; };
  }, [router, setRole]);

  return allowed ? children : null;
}
