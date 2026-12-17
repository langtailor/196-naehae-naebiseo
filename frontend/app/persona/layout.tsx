import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Persona · 내비서",
  manifest: "/persona/manifest.webmanifest",
  icons: { apple: "/persona/icon-180.png", icon: "/persona/icon-192.png" },
  appleWebApp: { capable: true, title: "Persona" },
};

export const viewport: Viewport = { themeColor: "#10213d" };

export default function PersonaLayout({ children }: { children: ReactNode }) {
  return children;
}
