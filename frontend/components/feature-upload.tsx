"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FeatureUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setError("CSV 파일만 올릴 수 있습니다.");
      return;
    }
    setError("");
    setFile(selected);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  return (
    <div className="mt-5 grid gap-4">
      <label
        htmlFor="feature-file"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition-colors focus-within:outline-2 focus-within:outline-foreground hover:bg-muted ${dragging ? "border-foreground bg-muted" : "border-border"}`}
      >
        <Upload aria-hidden="true" className="size-8 text-muted-foreground" />
        <span className="font-semibold">CSV 파일을 끌어다 놓거나 눌러서 선택하세요</span>
        <span className="text-sm text-muted-foreground">.csv 파일 1개</span>
        <input id="feature-file" type="file" accept=".csv,text/csv" onChange={handleChange} className="sr-only" />
      </label>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {file && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted p-3">
          <FileSpreadsheet aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={`${file.name} 선택 취소`} onClick={() => setFile(null)}>
            <X aria-hidden="true" />
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <p className="text-sm text-muted-foreground">업로드 기능은 준비 중입니다.</p>
        <Button type="button" disabled className="rounded-xl">업로드</Button>
      </div>
    </div>
  );
}
