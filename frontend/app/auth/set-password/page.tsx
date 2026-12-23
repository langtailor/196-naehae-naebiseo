import { SetPasswordForm } from "./set-password-form";

type SetPasswordPageProps = { searchParams: Promise<{ token?: string }> };

export default async function SetPasswordPage({ searchParams }: SetPasswordPageProps) {
  const { token = "" } = await searchParams;
  return (
    <main className="grid flex-1 place-items-center bg-background p-5">
      <section className="grid w-full max-w-sm gap-4 rounded-2xl border bg-card p-7 shadow-sm">
        <h1 className="text-2xl font-semibold">비밀번호 설정</h1>
        <SetPasswordForm token={token} />
      </section>
    </main>
  );
}
