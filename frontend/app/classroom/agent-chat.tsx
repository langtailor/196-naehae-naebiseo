"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

type AgentMessage = {
  sender: "user" | "agent";
  name: string;
  text: string;
  time: number;
};
type AgentChatData = {
  agents: { name: string; role: string }[];
  messages: AgentMessage[];
};

const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "다시 시도해 주세요.";

export function AgentChat() {
  const [chat, setChat] = useState<AgentChatData | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<AgentChatData>("/classroom/agents")
      .then(setChat)
      .catch((e: unknown) => setError(errorText(e)));
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [chat, pending]);

  if (!chat)
    return (
      <p role={error ? "alert" : "status"} className="text-sm">
        {error || "에이전트를 부르고 있습니다."}
      </p>
    );

  return (
    <div className="grid gap-3">
      <p className="text-xs text-muted-foreground">
        참여 · {chat.agents.map((a) => a.name).join(", ")}
      </p>
      <div
        aria-live="polite"
        className="grid max-h-80 gap-2 overflow-auto rounded-2xl bg-muted p-3 text-sm"
      >
        {!chat.messages.length && (
          <p className="text-muted-foreground">
            질문을 남기면 관련 있는 에이전트들이 답합니다.
          </p>
        )}
        {chat.messages.map((m, i) =>
          m.sender === "user" ? (
            <p
              key={m.time + "-" + i}
              className="ml-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 break-words text-primary-foreground"
            >
              {m.text}
            </p>
          ) : (
            <div
              key={m.time + "-" + i}
              className="max-w-[85%] rounded-lg bg-background px-3 py-2"
            >
              <strong className="flex items-center gap-1 text-xs text-primary">
                <Bot className="size-3.5" />
                {m.name}
              </strong>
              <p className="break-words whitespace-pre-line">{m.text}</p>
            </div>
          ),
        )}
        {pending && (
          <p role="status" className="text-muted-foreground">
            에이전트들이 답하는 중입니다…
          </p>
        )}
        <div ref={end} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const text = String(new FormData(form).get("text") ?? "");
          setPending(true);
          setError("");
          try {
            setChat(
              await api<AgentChatData>("/classroom/agents/chat", { text }),
            );
            form.reset();
          } catch (err) {
            setError(errorText(err));
          } finally {
            setPending(false);
          }
        }}
      >
        <Input
          name="text"
          aria-label="에이전트에게 보낼 메시지"
          placeholder="에이전트들에게 질문하기"
          maxLength={500}
          required
          disabled={pending}
        />
        <Button disabled={pending} aria-label="보내기">
          <SendHorizontal />
        </Button>
      </form>
    </div>
  );
}
