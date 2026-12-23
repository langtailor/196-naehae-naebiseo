"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

// 백엔드 POST /auth/setup/account 응답(SetupAccount)
type SetupAccount = { email: string };

type LoadState =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "ready"; email: string };

const invalidLink = "링크가 올바르지 않습니다. 메일의 버튼을 다시 눌러 주세요.";

export function SetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, setState] = useState<LoadState>(
    token ? { status: "loading" } : { status: "failed", message: invalidLink },
  );
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    // 링크를 확인만 하고 소모하지 않는다. 비밀번호를 저장할 때 한 번만 사용된다.
    api<SetupAccount>("/auth/setup/account", { token })
      .then((account) => {
        if (active) setState({ status: "ready", email: account.email });
      })
      .catch((err: unknown) => {
        if (active)
          setState({
            status: "failed",
            message: err instanceof Error ? err.message : invalidLink,
          });
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      await api("/auth/setup", {
        token,
        password: data.get("password"),
        password_confirm: data.get("password_confirm"),
      });
      router.replace("/login?notice=password_set");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "비밀번호를 설정하지 못했습니다.");
      setPending(false);
    }
  }

  if (state.status === "loading")
    return <p role="status" className="text-sm text-muted-foreground">링크를 확인하고 있습니다.</p>;
  if (state.status === "failed")
    return (
      <>
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
        <Link href="/login" className="justify-self-center text-sm underline underline-offset-4">
          로그인 화면으로
        </Link>
      </>
    );

  return (
    <form onSubmit={submit} className="grid gap-3" method="post">
      <p className="text-sm text-muted-foreground">
        내비서 강의실에서 사용할 비밀번호를 설정합니다.
      </p>
      <Label htmlFor="email">이메일</Label>
      <Input id="email" name="email" type="email" autoComplete="username" value={state.email} readOnly />
      <Label htmlFor="password">새 비밀번호 (8자 이상)</Label>
      <Input
        id="password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
      />
      <Label htmlFor="password_confirm">새 비밀번호 확인</Label>
      <Input
        id="password_confirm"
        name="password_confirm"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        required
      />
      {message && (
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "설정 중…" : "비밀번호 설정"}
      </Button>
    </form>
  );
}
