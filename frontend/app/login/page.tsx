import { LoginForm } from "@/components/login-form";

type LoginPageProps = { searchParams: Promise<{ error?: string }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  return <LoginForm failed={error === "google_login_failed"} />;
}
