"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export function DemoEntry() {
  const router = useRouter();
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const password = new FormData(form).get("password");
    setPending(true);
    setError("");
    try {
      const session = await api<{ demo: boolean }>("/auth/demo", { password });
      form.reset();
      setLoggedIn(true, session.demo);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401
        ? "비밀번호가 일치하지 않습니다."
        : "데모에 접속하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      setPending(false);
      form.querySelector("input")?.select();
    }
  }

  return (
    <form method="post" onSubmit={enter} className="mt-6 w-full max-w-sm">
      <div className="flex flex-col gap-2 min-[380px]:flex-row">
        <Input type="text" name="password" aria-label="데모 비밀번호" placeholder="비밀번호 입력"
          autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          required readOnly={pending} className="h-11 rounded-xl" />
        <Button type="submit" disabled={pending} className="h-11 rounded-xl px-5">
          {pending ? "확인 중…" : "관리자 데모 둘러보기"} <ArrowRight aria-hidden />
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </form>
  );
}
