"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError } from "@/lib/api";

const ALLOWED_EXTENSIONS = [".csv", ".xlsx"];
const ACCEPT = ".csv,text/csv,.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

type FeatureUploadResult = {
  file_name: string;
  saved_name: string;
  row_count: number;
  column_count: number;
  columns: string[];
  preview_rows: Record<string, string>[];
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FeatureUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<FeatureUploadResult | null>(null);

  function selectFile(selected: File | undefined) {
    if (!selected) return;
    setResult(null);
    const name = selected.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((extension) => name.endsWith(extension))) {
      setFile(null);
      setError("CSV 또는 엑셀(.xlsx) 파일만 올릴 수 있습니다.");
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

  function upload() {
    if (!file) return;
    const form = new FormData();
    form.append("file", file);

    setUploading(true);
    setError("");
    setResult(null);
    api<FeatureUploadResult>("/feature/upload", form)
      .then((data) => {
        if (!data || !Array.isArray(data.columns) || !Array.isArray(data.preview_rows)) {
          throw new Error("Invalid upload result");
        }
        setResult(data);
      })
      .catch((reason: unknown) => {
        setError(reason instanceof ApiError ? reason.message : "파일을 업로드하지 못했습니다.");
      })
      .finally(() => setUploading(false));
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
        <span className="font-semibold">CSV 또는 엑셀 파일을 끌어다 놓거나 눌러서 선택하세요</span>
        <span className="text-sm text-muted-foreground">.csv 또는 .xlsx 파일 1개 · 10MB 이하</span>
        <input id="feature-file" type="file" accept={ACCEPT} onChange={handleChange} className="sr-only" />
      </label>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {file && (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted p-3">
          <FileSpreadsheet aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={`${file.name} 선택 취소`} onClick={() => { setFile(null); setResult(null); }}>
            <X aria-hidden="true" />
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button type="button" disabled={!file || uploading} onClick={upload} className="rounded-xl">
          {uploading ? "업로드 중…" : "업로드"}
        </Button>
      </div>

      {result && (
        <section aria-labelledby="feature-result-title" className="grid gap-3 rounded-2xl border border-border bg-muted p-4">
          <h2 id="feature-result-title" className="text-lg font-bold">업로드 결과</h2>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{result.file_name}</span>
            {` · ${result.row_count.toLocaleString()}행 · ${result.column_count}열`}
          </p>
          <p className="text-sm text-muted-foreground">{`서버에 ${result.saved_name} 이름으로 저장했습니다.`}</p>
          <div className="max-h-[28rem] overflow-auto rounded-2xl border border-border bg-card">
            <Table className="whitespace-nowrap tabular-nums">
              <TableCaption className="sr-only">
                {`${result.file_name} 앞 ${result.preview_rows.length}행 미리보기`}
              </TableCaption>
              <TableHeader className="sticky top-0 bg-secondary">
                <TableRow>
                  {result.columns.map((column) => (
                    <TableHead key={column} scope="col" className="px-3">{column}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.preview_rows.map((row, index) => (
                  <TableRow key={index}>
                    {result.columns.map((column) => (
                      <TableCell key={column} className="px-3">{row[column]}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground">
            {`앞 ${result.preview_rows.length}행만 보여줍니다. 엑셀은 첫 번째 시트를 읽습니다.`}
          </p>
        </section>
      )}
    </div>
  );
}
