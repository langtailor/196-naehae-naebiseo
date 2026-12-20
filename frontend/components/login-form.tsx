"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useAppStore, type Session } from "@/lib/store";

const rememberedIdKey = "naebiseo-student-id";

function restoreId(form: HTMLFormElement | null) {
  if (!form) return;
  try {
    const username = localStorage.getItem(rememberedIdKey);
    if (username === null) return;
    form.querySelector<HTMLInputElement>("#username")!.value = username;
    form.querySelector<HTMLInputElement>("#remember")!.checked = !!username;
  } catch {
    // 브라우저의 저장소 사용이 차단되면 기본값을 유지한다.
  }
}

function saveId(value: string) {
  try {
    localStorage.setItem(rememberedIdKey, value);
  } catch {
    // 저장소가 차단된 브라우저에서도 로그인을 사용할 수 있다.
  }
}

const errors: Record<string, string> = {
  google_denied: "허용된 관리자 Google 계정으로 로그인해 주세요.",
  google_unavailable: "Google 로그인 설정을 확인해 주세요.",
  google_login_failed: "Google 로그인에 실패했습니다. 다시 시도하세요.",
};

export function LoginForm({ error }: { error?: string }) {
  const router = useRouter();
  const { role, setRole } = useAppStore();
  const [message, setMessage] = useState(error && Object.hasOwn(errors, error) ? errors[error] : "");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (role) router.replace("/admin");
  }, [role, router]);

  if (role) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const username = String(data.get("username")).trim();
    const password = data.get("password");
    setPending(true);
    try {
      const session = await api<Session>("/auth/student", { username, password });
      saveId(data.has("remember") ? username : "");
      setRole(session.role);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "수업에 접속하지 못했습니다.");
      setPending(false);
    }
  }

  return (
    <main className="grid flex-1 place-items-center bg-background p-5">
      <section className="grid w-full max-w-sm gap-4 rounded-2xl border bg-card p-7 shadow-sm">
        <h1 className="text-2xl font-semibold">수강생 로그인</h1>
        <form ref={restoreId} onSubmit={submit} className="grid gap-3" method="post">
          <Label htmlFor="username">아이디</Label>
          <Input id="username" name="username" autoComplete="username" autoCapitalize="none" placeholder="수강생 아이디" required />
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="비밀번호를 입력하세요" required />
          <Label className="my-1 cursor-pointer">
            <input type="checkbox" id="remember" name="remember" className="size-4 accent-primary"
              onChange={event => { if (!event.target.checked) saveId(""); }} />
            아이디 저장
          </Label>
          {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
          <Button type="submit" disabled={pending}>{pending ? "접속 중…" : "로그인"}</Button>
        </form>
        <div className="flex items-center gap-3 text-xs text-muted-foreground before:flex-1 before:border-t after:flex-1 after:border-t">강사 전용</div>
        <Button asChild variant="outline">
          <a href="/api/auth/google">Google로 강사 로그인</a>
        </Button>
        <Link href="/" className="justify-self-center text-sm underline underline-offset-4">홈으로</Link>
      </section>
    </main>
  );
}
