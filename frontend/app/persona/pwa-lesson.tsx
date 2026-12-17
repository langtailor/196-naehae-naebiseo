"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const instructions = [
  ["Android · Chrome", "오른쪽 위 메뉴에서 ‘홈 화면에 추가’를 선택한 뒤 ‘설치’를 누르세요."],
  ["iPhone · Safari", "공유 메뉴에서 ‘홈 화면에 추가’를 선택하세요. ‘웹 앱으로 열기’가 보이면 켠 뒤 추가하세요."],
  ["PC · Chrome 또는 Edge", "주소창의 설치 아이콘이나 브라우저 메뉴에서 이 사이트를 앱으로 설치하세요."],
];

export function PwaLesson() {
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const rememberPrompt = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallPrompt);
      setMessage("");
    };
    const installed = () => {
      setInstall(null);
      setMessage("설치가 완료되었습니다. Persona 아이콘으로 다시 열어 보세요.");
    };
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/persona-sw.js", { scope: "/persona" }).catch(() => {
        setMessage("연결 안내 화면을 등록하지 못했습니다. 온라인에서 실습을 계속할 수 있습니다.");
      });
    }
    if (standalone) return;
    window.addEventListener("beforeinstallprompt", rememberPrompt);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", rememberPrompt);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  async function installApp() {
    if (!install) return;
    setInstall(null);
    try {
      await install.prompt();
      const choice = await install.userChoice;
      if (choice.outcome === "dismissed") setMessage("설치를 취소했습니다. 아래 브라우저 메뉴로 다시 시도할 수 있습니다.");
    } catch {
      setMessage("설치 창을 열 수 없습니다. 아래 기기별 안내를 따라 주세요.");
    }
  }

  return (
    <>
      <p>Persona를 홈 화면에 추가해 보세요. 설치한 아이콘을 누르면 Persona 서비스 목록이 바로 열립니다.</p>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-muted p-4">
        <Image src="/persona/icon-192.png" alt="" width={64} height={64} className="rounded-2xl" />
        <div className="flex-1">
          <h3 className="text-lg font-semibold">Persona</h3>
          <p className="text-muted-foreground">내비서 · /persona</p>
        </div>
        {install && <Button onClick={installApp}><Download aria-hidden />앱 설치</Button>}
        <p className="w-full text-muted-foreground" role="status">
          {message || <>
            <span className="[@media(display-mode:standalone)]:hidden">{install ? "설치 창에서 확인하면 앱 목록에 추가됩니다." : "설치 버튼이 보이지 않으면 기기별 메뉴를 확인하세요."}</span>
            <span className="hidden [@media(display-mode:standalone)]:inline">Persona가 독립 앱 창에서 실행 중입니다.</span>
          </>}
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {instructions.map(([platform, text]) => (
          <div key={platform} className="rounded-2xl border p-4">
            <h3 className="font-semibold">{platform}</h3>
            <p className="mt-2 text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      <h3 className="text-base font-semibold">배포 후 확인할 세 가지</h3>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Vercel에 배포한 HTTPS 주소에서 <a className="underline" href="/persona/manifest.webmanifest" target="_blank" rel="noopener noreferrer">웹 앱 설정 파일</a>의 앱 이름과 아이콘, 시작 경로를 확인합니다.</li>
        <li>설치한 아이콘으로 열어 주소창 없는 독립 창에서 사주팔자 08의 예시 리포트까지 이동해 봅니다.</li>
        <li>인터넷을 끊고 다시 열어 연결 안내를 확인합니다. 온라인으로 돌아오면 ‘다시 시도’를 누르세요.</li>
      </ol>
      <p className="text-muted-foreground">실습에는 인터넷 연결이 필요합니다. 입력값과 리포트는 오프라인에 저장하지 않습니다.</p>
    </>
  );
}
