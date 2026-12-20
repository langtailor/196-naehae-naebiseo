import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";

export const metadata: Metadata = {
  title: "내비서",
  icons: { icon: { url: "/logo/langtailor-logo.webp", type: "image/webp" } },
};

const themeScript = `try {
  document.documentElement.classList.toggle("dark", localStorage.getItem("naebiseo-theme") === "dark");
} catch {
  // Keep the default theme when browser storage is unavailable.
}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <SiteNavigation
          logo="/logo/langtailor-logo.webp"
          brand="Naebiseo"
          slogan="My AI, Working My Way"
        />
        <div className="flex min-h-(--content-min-height) flex-col">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
