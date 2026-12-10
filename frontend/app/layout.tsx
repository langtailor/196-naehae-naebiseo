import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FloatingRemote } from "@/components/floating-remote";
import { MailModal } from "@/components/mail-modal";
import { SiteNavigation } from "@/components/site-navigation";

export const metadata: Metadata = {
  title: "내비서",
  icons: { icon: "/logo/favicon.ico" },
};

const themeScript = `try {
  document.documentElement.classList.toggle("dark", localStorage.getItem("naebiseo-theme") !== "light");
} catch {
  // Keep the default theme when browser storage is unavailable.
}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <FloatingRemote />
        <MailModal />
        <SiteNavigation />
        {children}
      </body>
    </html>
  );
}
