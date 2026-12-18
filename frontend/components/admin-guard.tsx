"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export function AdminGuard({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const router = useRouter();
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    api<{ demo: boolean }>("/auth/session").then(session => {
      if (!active) return;
      setLoggedIn(true, session.demo);
      if (session.demo === demo) setAllowed(true);
      else router.replace(session.demo ? "/demo" : "/admin");
    }).catch(() => {
      if (!active) return;
      setLoggedIn(false);
      router.replace("/login");
    });
    return () => { active = false; };
  }, [demo, router, setLoggedIn]);

  return allowed ? children : null;
}
