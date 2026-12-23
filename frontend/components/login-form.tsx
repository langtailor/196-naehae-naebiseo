"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useAppStore, type Session } from "@/lib/store";

const rememberedIdKey = "naebiseo-student-email";

function restoreId(form: HTMLFormElement | null) {
  if (!form) return;
  try {
    const username = localStorage.getItem(rememberedIdKey);
    if (username === null) return;
    form.querySelector<HTMLInputElement>("#username")!.value = username;
    const remember = form.querySelector<HTMLInputElement>("#remember");
    if (remember) remember.checked = !!username;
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

const notices: Record<string, string> = {
  password_set: "비밀번호 설정이 완료되었습니다. 이메일과 비밀번호로 로그인해 주세요.",
};

// 첫 로그인 설정과 비밀번호 찾기는 같은 요청을 쓰고 안내 문구만 다르다.
type Mode = "login" | "setup" | "reset";
const titles: Record<Mode, string> = {
  login: "수강생 로그인",
  setup: "첫 로그인 설정",
  reset: "비밀번호 찾기",
};
const guides: Record<Exclude<Mode, "login">, string> = {
  setup: "등록된 이메일을 입력하면 비밀번호 설정 링크를 보내 드립니다.",
  reset: "등록된 이메일을 입력하면 비밀번호 재설정 링크를 보내 드립니다.",
};

export function LoginForm({ error, notice }: { error?: string; notice?: string }) {
  const router = useRouter();
  const { role, setRole } = useAppStore();
  const [message, setMessage] = useState(
    error && Object.hasOwn(errors, error) ? errors[error] : "",
  );
  const [info, setInfo] = useState(
    notice && Object.hasOwn(notices, notice) ? notices[notice] : "",
  );
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (role) router.replace(role === "admin" ? "/admin" : "/classroom");
  }, [role, router]);

  if (role) return null;

  function switchMode(next: Mode) {
    setMode(next);
    setMessage("");
    setInfo("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const username = String(data.get("username")).trim();
    setPending(true);
    setMessage("");
    setInfo("");
    try {
      if (mode === "login") {
        const session = await api<Session>("/auth/student", {
          email: username,
          password: data.get("password"),
        });
        saveId(data.has("remember") ? username : "");
        setRole(session.role);
        return;
      }
      const result = await api<{ message: string }>("/auth/student/recover", {
        email: username,
      });
      setInfo(result.message);
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "요청을 처리하지 못했습니다.",
      );
    }
    setPending(false);
  }

  return (
    <main className="grid flex-1 place-items-center bg-background p-5">
      <section className="grid w-full max-w-sm gap-4 rounded-2xl border bg-card p-7 shadow-sm">
        <h1 className="text-2xl font-semibold">{titles[mode]}</h1>
        {mode !== "login" && (
          <p className="text-sm text-muted-foreground">{guides[mode]}</p>
        )}
        <form
          ref={restoreId}
          onSubmit={submit}
          className="grid gap-3"
          method="post"
        >
          <Label htmlFor="username">이메일</Label>
          <Input
            id="username"
            name="username"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            placeholder="수강생 이메일"
            required
          />
          {mode === "login" && (
            <>
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="비밀번호를 입력하세요"
                required
              />
              <Label className="my-1 cursor-pointer">
                <input
                  type="checkbox"
                  id="remember"
                  name="remember"
                  className="size-4 accent-primary"
                  onChange={(event) => {
                    if (!event.target.checked) saveId("");
                  }}
                />
                이메일 저장
              </Label>
            </>
          )}
          {message && (
            <p role="alert" className="text-sm text-destructive">
              {message}
            </p>
          )}
          {info && (
            <p role="status" className="text-sm text-primary">
              {info}
            </p>
          )}
          <Button type="submit" disabled={pending}>
            {pending
              ? "처리 중…"
              : mode === "login"
                ? "로그인"
                : "안내 메일 받기"}
          </Button>
          {mode === "login" ? (
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <button
                type="button"
                className="font-semibold text-primary underline"
                onClick={() => switchMode("setup")}
              >
                처음 오셨나요? 첫 로그인 설정
              </button>
              <button
                type="button"
                className="text-muted-foreground underline"
                onClick={() => switchMode("reset")}
              >
                비밀번호 찾기
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="text-sm font-semibold text-primary underline"
              onClick={() => switchMode("login")}
            >
              로그인으로 돌아가기
            </button>
          )}
        </form>
        <div className="flex items-center gap-3 text-xs text-muted-foreground before:flex-1 before:border-t after:flex-1 after:border-t">
          강사 전용
        </div>
        <Button asChild variant="outline">
          <a href="/api/auth/google">Google로 강사 로그인</a>
        </Button>
        <Link
          href="/"
          className="justify-self-center text-sm underline underline-offset-4"
        >
          홈으로
        </Link>
      </section>
    </main>
  );
}
