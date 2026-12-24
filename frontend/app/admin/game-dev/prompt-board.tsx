"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

// 백엔드 /admin/game-dev/prompts 응답(PromptDto)과 같은 구조
export interface GameDevPrompt {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

// 백엔드 POST·PUT /admin/game-dev/prompts 요청(PromptRequest)
interface PromptRequest {
  title: string;
  content: string;
}

type LoadState =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "loaded"; prompts: GameDevPrompt[] };

const emptyForm: PromptRequest = { title: "", content: "" };
const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function PromptBoard() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState<PromptRequest>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    api<GameDevPrompt[]>("/admin/game-dev/prompts")
      .then((prompts) => {
        if (active) setState({ status: "loaded", prompts });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: "failed", message: errorMessage(error, "프롬프트 목록을 불러오지 못했습니다.") });
      });
    return () => {
      active = false;
    };
  }, [version]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function edit(prompt: GameDevPrompt) {
    setForm({ title: prompt.title, content: prompt.content });
    setEditingId(prompt.id);
    setMessage("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const saved = editingId === null
        ? await api<GameDevPrompt>("/admin/game-dev/prompts", form)
        : await api<GameDevPrompt>(`/admin/game-dev/prompts/${editingId}`, form, "PUT");
      setMessage(`"${saved.title}" 프롬프트를 저장했습니다.`);
      resetForm();
      setVersion((v) => v + 1);
    } catch (error) {
      setMessage(errorMessage(error, "프롬프트를 저장하지 못했습니다."));
    } finally {
      setSaving(false);
    }
  }

  async function remove(prompt: GameDevPrompt) {
    if (!window.confirm(`"${prompt.title}" 프롬프트를 삭제할까요?`)) return;
    setSaving(true);
    setMessage("");
    try {
      const deleted = await api<GameDevPrompt>(`/admin/game-dev/prompts/${prompt.id}`, undefined, "DELETE");
      setMessage(`"${deleted.title}" 프롬프트를 삭제했습니다.`);
      if (editingId === deleted.id) resetForm();
      setVersion((v) => v + 1);
    } catch (error) {
      setMessage(errorMessage(error, "프롬프트를 삭제하지 못했습니다."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="border-b border-border pb-4">
        <h1 id="admin-game-dev-title" className="text-xl font-bold sm:text-2xl">게임개발실</h1>
        <p className="mt-1 text-sm text-muted-foreground">루틴 프롬프트를 저장하고 관리합니다.</p>
      </header>

      <form onSubmit={(event) => void save(event)} className="mt-4 grid gap-3 rounded-2xl border border-border p-4">
        <h2 className="font-semibold">{editingId === null ? "새 프롬프트" : "프롬프트 수정"}</h2>
        <div className="grid gap-1.5">
          <Label htmlFor="prompt-title">제목</Label>
          <Input id="prompt-title" required maxLength={100} value={form.title}
            placeholder="예: 지난밤 개발 보고"
            onChange={(event) => setForm({ ...form, title: event.target.value })} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="prompt-content">내용</Label>
          <Textarea id="prompt-content" required maxLength={10000} value={form.content}
            className="min-h-60 font-mono"
            placeholder="루틴 프롬프트를 붙여 넣으세요."
            onChange={(event) => setForm({ ...form, content: event.target.value })} />
        </div>
        <div className="flex justify-end gap-2">
          {editingId !== null && (
            <Button type="button" variant="outline" disabled={saving} onClick={resetForm}>취소</Button>
          )}
          <Button type="submit" disabled={saving}>{saving ? "저장 중…" : "저장"}</Button>
        </div>
      </form>

      {message && <p role="status" className="mt-4 text-sm text-primary">{message}</p>}
      {state.status === "loading" && <p className="mt-4 text-sm text-muted-foreground">프롬프트 목록을 불러오는 중…</p>}
      {state.status === "failed" && <p role="alert" className="mt-4 text-sm text-destructive">{state.message}</p>}
      {state.status === "loaded" && (
        state.prompts.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
            저장된 프롬프트가 없습니다.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {state.prompts.map((prompt) => (
              <li key={prompt.id} className="rounded-2xl border border-border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="mr-auto font-semibold">{prompt.title}</h3>
                  <span className="text-xs text-muted-foreground">{dateFormat.format(new Date(prompt.updated_at))}</span>
                  <Button size="sm" variant="outline" disabled={saving} onClick={() => edit(prompt)}>수정</Button>
                  <Button size="sm" variant="outline" disabled={saving} onClick={() => void remove(prompt)}>삭제</Button>
                </div>
                <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words text-sm text-muted-foreground">{prompt.content}</pre>
              </li>
            ))}
          </ul>
        )
      )}
    </>
  );
}
