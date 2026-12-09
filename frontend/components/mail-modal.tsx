"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, Copy, FileText, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";

const RECIPIENT_EMAIL = "taylor@langtailor.com";
const MAX_FILES = 3;

export function MailModal() {
  const open = useAppStore((state) => state.mailOpen);
  const setOpen = useAppStore((state) => state.setMailOpen);
  const [replyEmail, setReplyEmail] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(RECIPIENT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNotice("클립보드 복사에 실패했습니다. 주소를 직접 복사해 주세요.");
    }
  }

  function handleAddFiles(event: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (picked.length === 0) return;

    setFiles((previous) => {
      const merged = [...previous, ...picked];
      if (merged.length > MAX_FILES) {
        setNotice(`첨부파일은 최대 ${MAX_FILES}개까지 선택할 수 있습니다.`);
        return merged.slice(0, MAX_FILES);
      }
      setNotice(null);
      return merged;
    });
  }

  function handleRemoveFile(indexToRemove: number) {
    setFiles((previous) => previous.filter((_, index) => index !== indexToRemove));
    setNotice(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = replyEmail.trim();
    const trimmedContent = content.trim();
    if (!trimmedEmail || !trimmedContent) return;

    const subject = encodeURIComponent(`[내비서 문의] ${trimmedEmail}`);
    const bodyLines = [
      `회신받을 이메일: ${trimmedEmail}`,
      "",
      trimmedContent,
    ];
    if (files.length > 0) {
      bodyLines.push("", `선택한 첨부파일(${files.length}개): ${files.map((f) => f.name).join(", ")}`);
    }
    const body = encodeURIComponent(bodyLines.join("\n"));

    window.location.href = `mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${body}`;
    if (files.length > 0) {
      setNotice("기본 메일 앱이 열렸습니다. 첨부파일은 메일 앱에서 직접 추가해 주세요.");
    }
  }

  const canSubmit = replyEmail.trim().length > 0 && content.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl rounded-2xl p-6 sm:max-w-xl">
        <div className="flex items-center gap-3 pr-8">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-emerald-900">
            <svg viewBox="0 0 32 32" fill="none" className="size-9" aria-hidden="true">
              <path d="M10 24c4-6 9-10 15-12-2 6-5 11-11 14l-4-2Z" fill="#9ca3af" />
              <path d="M13 13c2-3 6-5 9-3 1 2 0 5-2 7l-7-4Z" fill="#c2410c" />
              <circle cx="20.5" cy="11.5" r="1" fill="#111827" />
              <path d="M23 11l3-1-2 2.5" fill="#d97706" />
              <path d="M12 20c3-1 5 0 7 2" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <DialogTitle className="text-lg font-bold text-foreground">메일 보내기</DialogTitle>
            <DialogDescription>
              아래에서 바로 보내거나, 본인 메일함에서 직접 발송하셔도 됩니다.
            </DialogDescription>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-4">
          <p className="mb-2 text-xs text-muted-foreground">
            받는 사람 · 클릭하면 메일 주소가 복사됩니다
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyEmail}
            className="rounded-lg border-2 border-emerald-700 font-semibold hover:bg-emerald-50/50 dark:border-emerald-700 dark:hover:bg-emerald-950/50"
          >
            <span className="underline underline-offset-4">{RECIPIENT_EMAIL}</span>
            {copied ? (
              <Check className="text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="text-muted-foreground" aria-hidden="true" />
            )}
          </Button>
          {copied && (
            <span className="ml-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              복사됨
            </span>
          )}
          <p className="mt-2.5 text-xs text-muted-foreground">
            메일 주소를 복사해 본인 메일함에서 발송하셔도 됩니다. 아래 양식을 이용하면 Taylor에게 바로 전송됩니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-1.5">
            <Label htmlFor="reply-email" className="text-xs text-muted-foreground">
              회신받을 이메일
            </Label>
            <Input
              id="reply-email"
              type="email"
              placeholder="you@example.com"
              value={replyEmail}
              onChange={(event) => setReplyEmail(event.target.value)}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="mail-content" className="text-xs text-muted-foreground">
              내용
            </Label>
            <Textarea
              id="mail-content"
              rows={5}
              placeholder="전달할 내용을 입력하세요"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              첨부파일 (선택, 최대 {MAX_FILES}개) — 이미지 또는 PDF/TXT/DOC/HWP 첨부 가능
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={handleAddFiles}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.doc,.docx,.hwp,.hwpx"
                multiple
                hidden
                onChange={handleAddFiles}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={files.length >= MAX_FILES}
                onClick={() => imageInputRef.current?.click()}
              >
                <Paperclip aria-hidden="true" />
                이미지 선택
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={files.length >= MAX_FILES}
                onClick={() => fileInputRef.current?.click()}
              >
                <FileText aria-hidden="true" />
                파일 선택
              </Button>
            </div>
            {files.length > 0 && (
              <ul className="flex flex-wrap gap-2 pt-1">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs"
                  >
                    <span className="max-w-44 truncate">{file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFile(index)}
                      aria-label={`${file.name} 제거`}
                      className="size-5 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {notice && (
            <p className="text-xs text-muted-foreground" role="status">
              {notice}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={!canSubmit}>
              보내기
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
