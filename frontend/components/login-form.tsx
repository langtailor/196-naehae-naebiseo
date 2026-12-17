"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

type LoginFormProps = { failed: boolean };

export function LoginForm({ failed }: LoginFormProps) {
  const router = useRouter();
  const loggedIn = useAppStore((state) => state.loggedIn);

  useEffect(() => {
    if (loggedIn) router.replace("/admin");
  }, [loggedIn, router]);

  if (loggedIn) return null;

  return (
    <main className="grid flex-1 place-items-center bg-background p-5">
      <section className="grid w-full max-w-sm gap-3 rounded-2xl border bg-card p-7 shadow-sm">
        <h1 className="text-2xl font-semibold">내비서 로그인</h1>
        <p className="mb-2 text-sm text-muted-foreground">Google 계정으로 로그인하세요.</p>
        {failed && <p role="alert" className="text-sm text-destructive">Google 로그인에 실패했습니다. 다시 시도하세요.</p>}
        <Button asChild>
          {/* OAuth 는 페이지 이동이 필요하므로 백엔드 주소로 직접 이동한다. */}
          <a href="/api/auth/google">Google로 로그인</a>
        </Button>
        <Link href="/" className="justify-self-center text-sm underline underline-offset-4">홈으로</Link>
      </section>
    </main>
  );
}
