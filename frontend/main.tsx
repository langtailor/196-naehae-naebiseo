import "./index.css";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Search } from "lucide-react";
import { LoginForm } from "./LoginForm";
import { FloatingRemote } from "@/components/floating-remote";
import { MailModal } from "@/components/mail-modal";
import { SiteNavigation } from "@/components/site-navigation";
import { Chat } from "./Chat";
import { TitanicPage } from "./TitanicPage";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [path, setPath] = useState(window.location.pathname);
  const [mailOpen, setMailOpen] = useState(false);

  function navigate(to: string) {
    if (path !== to) window.history.pushState(null, "", to);
    setPath(to);
  }

  useEffect(() => {
    const syncPath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", syncPath);
    return () => window.removeEventListener("popstate", syncPath);
  }, []);

  let page;
  if (path === "/titanic") {
    page = <TitanicPage />;
  } else if (!loggedIn && path === "/login") {
    page = (
      <LoginForm onLogin={() => {
        window.history.replaceState(null, "", "/");
        setPath("/");
        setLoggedIn(true);
      }} />
    );
  } else {
    page = (
      <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6 font-sans md:w-[70%]">
      <div className="mx-auto my-8 flex h-16 items-center gap-2 rounded-2xl border border-current dark:border-border px-4 md:w-[69%]">
        <Search className="size-5 shrink-0" aria-hidden="true" />
        <input type="search" aria-label="검색" placeholder="search" disabled className="w-full min-w-0" />
      </div>
      <div
        aria-hidden="true"
        className="aspect-[9/1] min-h-16 border border-current dark:border-border dark:text-border"
        style={{
          backgroundImage: "linear-gradient(to top right, transparent calc(50% - .5px), currentColor 50%, transparent calc(50% + .5px)), linear-gradient(to bottom right, transparent calc(50% - .5px), currentColor 50%, transparent calc(50% + .5px))",
        }}
      />
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,11fr)_minmax(0,4fr)]">
        <section aria-label="메인 콘텐츠" className="flex h-[48vh] min-h-64 flex-col border border-current dark:border-border px-3">
          {loggedIn && <Chat />}
        </section>
        <aside aria-labelledby="group-name" className="relative min-h-32 border border-current dark:border-border">
          <h2 id="group-name" className="absolute -top-3 left-4 bg-background px-1 text-sm">Group Name</h2>
        </aside>
      </div>
      </main>
    );
  }

  return (
    <>
      <FloatingRemote
        path={path}
        onNavigate={navigate}
        onOpenMail={() => setMailOpen(true)}
      />
      <MailModal open={mailOpen} onClose={() => setMailOpen(false)} />
      <SiteNavigation loggedIn={loggedIn} onNavigate={navigate} onLogout={() => setLoggedIn(false)} />
      {page}
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
