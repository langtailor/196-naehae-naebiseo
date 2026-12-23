"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { demoMessages } from "./messages";
import { api } from "@/lib/api";

export interface Mail {
  id: number;
  sender: string;
  subject: string;
  body: string;
  sent_at: string;
}

const DEMO_PAGE_SIZE = 10;
const BLOCK_SIZE = 10;

type Mode = "list" | "write";

export function MailBoard() {
  const demo = useAppStore((state) => state.role !== "admin");
  const mails = demo ? demoMessages : [];
  const [mode, setMode] = useState<Mode>("list");

  return (
    <>
      <header className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
        <h1 id="admin-mail-title" className="text-xl font-bold sm:text-2xl">메일 관리</h1>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === "list" ? "default" : "outline"}
            aria-pressed={mode === "list"}
            onClick={() => setMode("list")}
          >
            메일 목록
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "write" ? "default" : "outline"}
            aria-pressed={mode === "write"}
            onClick={() => setMode("write")}
          >
            메일 쓰기
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/mail/address-book">주소록</Link>
          </Button>
        </div>
      </header>
      <p className="mt-4 text-sm text-muted-foreground">
        {demo ? "수강생 실습용 예시 메일입니다. 실제 메일은 발송되지 않습니다." : "강사 계정입니다. 보내기를 누르면 실제 메일이 발송됩니다."}
      </p>
      {mode === "list" ? <MailList mails={mails} pageSize={demo ? DEMO_PAGE_SIZE : 20} /> : <MailWrite demo={demo} />}
    </>
  );
}

function MailList({ mails, pageSize }: { mails: Mail[]; pageSize: number }) {
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);

  const totalPages = Math.max(1, Math.ceil(mails.length / pageSize));
  const blockStart = Math.floor((page - 1) / BLOCK_SIZE) * BLOCK_SIZE + 1;
  const blockEnd = Math.min(blockStart + BLOCK_SIZE - 1, totalPages);
  const pages = Array.from({ length: blockEnd - blockStart + 1 }, (_, index) => blockStart + index);
  const visible = mails.slice((page - 1) * pageSize, page * pageSize);

  const goTo = (next: number) => {
    setPage(next);
    setOpenId(null);
  };

  return (
    <div className="pt-4">
      <p className="text-sm text-muted-foreground">전체 {mails.length.toLocaleString()}통</p>
      {visible.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          메일이 없습니다.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border rounded-2xl border border-border">
          {visible.map((mail) => {
            const open = openId === mail.id;
            return (
              <li key={mail.id}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`mail-body-${mail.id}`}
                  onClick={() => setOpenId(open ? null : mail.id)}
                  className="grid w-full grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-left text-sm hover:bg-muted/50 aria-expanded:bg-muted sm:grid-cols-[7rem_1fr_auto_auto]"
                >
                  <span className="truncate text-muted-foreground">{mail.sender}</span>
                  <span className="col-span-3 row-start-2 font-medium break-keep sm:col-span-1 sm:row-auto">{mail.subject}</span>
                  <span className="text-xs text-muted-foreground">{mail.sent_at}</span>
                  <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                <div id={`mail-body-${mail.id}`} hidden={!open} className="whitespace-pre-wrap bg-muted/30 px-4 py-3 text-sm">
                  {mail.body}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <nav aria-label="메일 페이지" className="mt-4 flex items-center justify-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="이전 페이지"
          disabled={page === 1}
          onClick={() => goTo(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        {pages.map((number) => (
          <Button
            key={number}
            type="button"
            size="sm"
            variant={number === page ? "default" : "ghost"}
            aria-current={number === page ? "page" : undefined}
            onClick={() => goTo(number)}
          >
            {number}
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="다음 페이지"
          disabled={page === totalPages}
          onClick={() => goTo(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </nav>
    </div>
  );
}

interface SendEmailRequest {
  recipient: string;
  subject: string;
  body: string;
}

interface SendEmailResult {
  id: string;
}

const demoSubject = "[테스트 메일] 하루를 시작하며 읽는 철학자의 문장 10선";
const demoBody = `성찰하지 않는 삶은 살 가치가 없다. — 소크라테스
나는 생각한다. 그러므로 나는 존재한다. — 데카르트
인간은 생각하는 갈대다. — 파스칼
천 리 길도 발밑에서 시작된다. — 노자
세 사람이 함께 걸으면 그중에 반드시 나의 스승이 있다. — 공자
사람을 괴롭히는 것은 사건 자체가 아니라 그 사건에 대한 판단이다. — 에픽테토스
우리에게 주어진 시간이 짧은 것이 아니라 우리가 많은 시간을 낭비하는 것이다. — 세네카
그대 자신의 지성을 사용할 용기를 가져라. — 칸트
살아갈 이유가 있는 사람은 거의 어떤 어려움도 견딜 수 있다. — 니체
내 언어의 한계는 내 세계의 한계다. — 비트겐슈타인`;

function MailWrite({ demo }: { demo: boolean }) {
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (demo) {
      setMessage("수강생 계정에서는 메일이 전송되지 않습니다.");
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const request: SendEmailRequest = {
      recipient: String(data.get("recipient") ?? ""),
      subject: String(data.get("subject") ?? ""),
      body: String(data.get("body") ?? ""),
    };
    setSending(true);
    setMessage("");
    try {
      await api<SendEmailResult>("/send-email", request);
      setFailed(false);
      setMessage("메일을 보냈습니다.");
      form.reset();
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "메일을 보내지 못했습니다.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate={demo} className="space-y-4 pt-4">
      <div className="space-y-1.5">
        <Label htmlFor="mail-recipient">받는 사람</Label>
        <Input id="mail-recipient" name="recipient" type="email" required placeholder="name@example.com" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="mail-subject">제목</Label>
        <Input id="mail-subject" name="subject" defaultValue={demo ? demoSubject : ""} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="mail-body">내용</Label>
        <Textarea id="mail-body" name="body" defaultValue={demo ? demoBody : ""} required className="min-h-64" />
      </div>
      <div className="flex items-center justify-end gap-3">
        {!demo && message && (
          <p role="alert" className={`text-sm ${failed ? "text-destructive" : "text-muted-foreground"}`}>{message}</p>
        )}
        <Button type="submit" disabled={sending}>{sending ? "보내는 중…" : "보내기"}</Button>
      </div>
      {demo && message && (
        <p role="alert" className="text-right text-sm font-medium text-red-700 dark:text-red-400">{message}</p>
      )}
    </form>
  );
}
