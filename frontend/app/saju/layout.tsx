import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "사주한입 · 내비서",
  manifest: "/saju/manifest.webmanifest",
  icons: { apple: "/saju/icon-180.png", icon: "/saju/icon-192.png" },
  appleWebApp: { capable: true, title: "사주한입" },
};

export const viewport: Viewport = { themeColor: "#10213d" };

export default function SajuLayout({ children }: { children: ReactNode }) {
  return children;
}
