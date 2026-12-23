"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

export function MemberChat() {
  const loggedIn = useAppStore((state) => state.role !== null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

  const conversation = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = conversation.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, sending]);

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!loggedIn || !text || sending) return;

    setMessages((previous) => [...previous, { role: "나", text }]);
    setQuestion("");
    setSending(true);

    try {
      const { answer } = await api<ChatResponse>("/chat", { question: text });
      if (!answer?.trim()) throw new Error();
      setMessages((previous) => [...previous, { role: "내비서", text: answer }]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "오류", text: "로컬 LLM에서 답변을 받지 못했습니다. 잠시 후 다시 시도해 주세요." },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label="로컬 LLM 채팅" className="flex h-[calc(100dvh-12rem)] min-h-64 max-h-[36rem] flex-col rounded-2xl border bg-card px-3">
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        className="min-h-0 flex-1 overflow-y-auto wrap-anywhere"
      >
        {messages.map((message, index) => {
          const mine = message.role === "나";
          return (
            <article
              key={index}
              aria-label={mine ? "내 질문" : message.role}
              className={cn(
                "leading-relaxed whitespace-pre-wrap",
                mine
                  ? "mt-6 mb-3 ml-auto w-fit max-w-[80%] rounded-2xl bg-secondary px-3 py-2"
                  : "mb-6",
              )}
            >
              {!mine && <strong>{message.role}</strong>}
              <div>{message.text}</div>
            </article>
          );
        })}
        {sending && <p>내비서가 답변을 준비하고 있습니다.</p>}
      </section>
      {!loggedIn && (
        <p className="text-center text-sm text-muted-foreground">
          질문을 보내려면 <Link href="/login" className="font-semibold text-primary underline underline-offset-4">로그인</Link>해 주세요.
        </p>
      )}
      <form onSubmit={sendQuestion} className="flex items-center gap-2 py-2">
        <label htmlFor="question" className="shrink-0 text-sm font-medium">
          질문
        </label>
        <Input
          id="question"
          placeholder="한국 수도는 어디야?"
          disabled={!loggedIn}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          className="min-w-0 flex-1"
        />
        <Button disabled={!loggedIn || sending} type="submit">
          {sending ? "응답 대기 중" : "보내기"}
        </Button>
      </form>
    </section>
  );
}
