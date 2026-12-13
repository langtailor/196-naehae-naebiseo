"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

type LoginResponse = { ok: boolean; user?: { email?: string } };

export function LoginForm() {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);
  const setLoggedIn = useAppStore((state) => state.setLoggedIn);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (loggedIn) router.replace("/");
  }, [loggedIn, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    setError("");
    setPending(true);

    try {
      const result = await api<LoginResponse>("/login", {
        email: fields.get("email"),
        password: fields.get("password"),
      });
      if (result?.ok !== true || !result.user?.email) {
        throw new Error("로그인에 실패했습니다.");
      }
      setLoggedIn(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "로그인에 실패했습니다.");
    } finally {
      setPending(false);
    }
  }

  if (loggedIn) return null;

  return (
    <main className="grid min-h-svh place-items-center bg-background p-5">
      <form className="grid w-full max-w-sm gap-3 rounded-2xl border bg-card p-7 shadow-sm" onSubmit={submit}>
        <h1 className="text-2xl font-semibold">내비서 로그인</h1>
        <p className="mb-2 text-sm text-muted-foreground">등록된 이메일로 로그인하세요.</p>
        <Label htmlFor="email" className="font-normal">이메일</Label>
        <Input id="email" name="email" type="email" autoComplete="username"
          placeholder="example@email.com" required />
        <Label htmlFor="password" className="font-normal">비밀번호</Label>
        <Input id="password" name="password" type="password"
          autoComplete="current-password" required />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "로그인 중…" : "로그인"}
        </Button>
        <Link href="/" className="justify-self-center text-sm underline underline-offset-4">홈으로</Link>
      </form>
    </main>
  );
}
