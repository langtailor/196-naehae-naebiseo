"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function AdminGuard({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    api<{ demo: boolean }>("/auth/session").then(session => {
      if (!active) return;
      if (session.demo === demo) setAllowed(true);
      else router.replace(session.demo ? "/demo" : "/admin");
    }).catch(() => {
      if (active) router.replace("/login");
    });
    return () => { active = false; };
  }, [demo, router]);

  return allowed ? children : null;
}
