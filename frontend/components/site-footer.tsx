import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-white px-4 py-9 text-center font-sans text-sm text-muted-foreground dark:bg-[#2e2e2e]">
      <div className="flex flex-col items-center justify-center gap-2 min-[400px]:flex-row min-[400px]:gap-4">
        <Link href="/" className="flex items-center gap-2 text-[23px] font-bold tracking-[-0.04em] text-foreground">
          <Image src="/logo/langtailor-logo.webp" alt="" width={40} height={40} unoptimized />
          Naebiseo
        </Link>
        <p className="min-[400px]:border-l min-[400px]:pl-4">
          A product by <a href="https://langtailor.com/" className="font-bold text-foreground hover:underline">LangTailor</a>
        </p>
      </div>
      <p className="mt-4 text-xl font-bold tracking-tight text-foreground">Tailored AI for You.</p>
      <p className="mt-1">내 일에 맞게, AI를 재단하다.</p>
      <p className="mt-5 break-keep">
        <strong className="text-foreground">랭테일러(LangTailor)</strong>가 설계하고 개발합니다.
      </p>
      <a href="mailto:taylor@langtailor.com" className="mt-1 inline-block font-semibold text-foreground underline underline-offset-2">
        taylor@langtailor.com
      </a>
      <p className="mt-5 text-xs">© LangTailor. All rights reserved.</p>
    </footer>
  );
}
