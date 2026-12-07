import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "./api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LoginResponse = { ok: boolean; user?: { email?: string } };

export function LoginForm({ onLogin }: { onLogin: (email: string) => void }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
      onLogin(result.user.email);
    } catch (error) {
      setError(error instanceof Error ? error.message : "로그인에 실패했습니다.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 p-5">
      <form className="grid w-full max-w-sm gap-3 rounded-2xl border bg-card p-7 shadow-sm" onSubmit={submit}>
        <h1 className="text-2xl font-semibold">내비서 로그인</h1>
        <p className="mb-2 text-sm text-muted-foreground">등록된 이메일로 로그인하세요.</p>
        <label htmlFor="email">이메일</label>
        <Input id="email" name="email" type="email" autoComplete="username"
          placeholder="example@email.com" required />
        <label htmlFor="password">비밀번호</label>
        <Input id="password" name="password" type="password"
          autoComplete="current-password" required />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "로그인 중…" : "로그인"}
        </Button>
        <a href="/" className="justify-self-center text-sm underline underline-offset-4">홈으로</a>
      </form>
    </main>
  );
}
