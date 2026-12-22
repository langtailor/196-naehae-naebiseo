import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Session } from "./store";

export async function requireSession(adminOnly = false) {
  const jar = await cookies();
  const cookie = ["naebiseo_access_token", "naebiseo_classroom"]
    .flatMap((name) =>
      jar.has(name) ? [name + "=" + jar.get(name)?.value] : [],
    )
    .join("; ");
  if (!cookie) redirect("/login");
  const response = await fetch(process.env.BACKEND_URL + "/auth/session", {
    cache: "no-store",
    headers: { cookie },
    redirect: "error",
  });
  if (!response.ok) redirect("/login");
  const { role }: Session = await response.json();
  if (role !== "student" && role !== "admin") redirect("/login");
  if (adminOnly && role !== "admin") redirect("/classroom");
  return role;
}
