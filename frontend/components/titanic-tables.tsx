import { useEffect, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";

export const labels: Record<string, string> = {
  PassengerId: "승객 번호", Survived: "생존 여부", Pclass: "객실 등급",
  Name: "이름", Sex: "성별", Age: "나이", SibSp: "형제자매·배우자 수",
  Parch: "부모·자녀 수", Ticket: "승차권 번호", Fare: "운임",
  Cabin: "객실 번호", Embarked: "승선항",
};

export function columnLabel(key: string) {
  return labels[key] ? `${labels[key]}(${key})` : key;
}

export type Passenger = Record<string, string>;
type TrainPage = { rows: Passenger[]; total: number; page: number; page_size: number };

export function Choice({ label, value, options, onChange, disabled }: {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className="w-full min-w-36 rounded-xl bg-background dark:bg-background">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {Object.entries(options).map(([key, text]) => (
          <SelectItem key={key} value={key}>{text}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function PassengerTable({ data, caption, onPage, changed, empty }: {
  data: TrainPage;
  caption: string;
  onPage: (page: number) => void;
  changed?: Set<Passenger>;
  empty: string;
}) {
  const { rows, total, page, page_size } = data;
  const pages = Math.max(1, Math.ceil(total / page_size));
  const columns = Object.keys(rows[0] ?? {});
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p role="status" className="tabular-nums">{total}명 · {page} / {pages} 페이지</p>
        {total > 0 && (
          <span className="order-last flex w-full items-center gap-1 text-xs text-muted-foreground sm:order-none sm:w-auto">
            <MoveHorizontal size={15} aria-hidden /> 좌우로 스크롤해 모든 열을 확인하세요.
          </span>
        )}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>이전</Button>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>다음</Button>
        </div>
      </div>
      {total === 0 ? <p className="rounded-2xl border p-6 text-center text-sm text-muted-foreground">{empty}</p> : (
        <div className="overflow-x-auto rounded-2xl border" tabIndex={0} role="region" aria-label={caption}>
          <table className="w-full text-left text-sm whitespace-nowrap tabular-nums">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-secondary/60">
              <tr>{columns.map(key => <th scope="col" className="px-3 py-3 font-semibold" key={key}>{columnLabel(key)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.PassengerId ?? index} className="border-t hover:bg-secondary/30">
                  {columns.map(key => (
                    <td key={key} className={`px-3 py-2.5 ${key === "Name" ? "min-w-48 max-w-60 whitespace-normal" : ""}`}>
                      {key === "Age" && changed?.has(row) ? (
                        <strong title="중앙값으로 대체" className="rounded bg-secondary px-1.5 py-1 underline decoration-dotted">{row[key]}</strong>
                      ) : row[key] || <span className="text-muted-foreground">결측</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const searchOptions = { all: "전체 열", ...Object.fromEntries(Object.keys(labels).map(key => [key, columnLabel(key)])) };

export function TrainExplorer() {
  const [filters, setFilters] = useState({ column: "all", query: "", missing: false, page: 1 });
  const [data, setData] = useState<TrainPage | null>(null);
  const [failed, setFailed] = useState(false);

  function update(changes: Partial<typeof filters>) {
    setData(null);
    setFailed(false);
    setFilters({ ...filters, page: 1, ...changes });
  }

  useEffect(() => {
    let active = true;
    const { column, query, missing, page } = filters;
    const params = new URLSearchParams({
      column: column === "all" ? "" : column, query, missing: String(missing), page: String(page),
    });
    const timer = setTimeout(() => {
      api<TrainPage>(`/titanic/train?${params}`)
        .then(result => { if (active) setData(result); })
        .catch(() => { if (active) setFailed(true); });
    }, query ? 200 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [filters]);

  return (
    <section className="mt-5 space-y-3" aria-label="원본 탐색">
      <h3 className="font-semibold">train.csv 원본</h3>
      <div className="grid gap-2 sm:grid-cols-[auto_1fr_auto]">
        <Choice label="검색할 열" value={filters.column} options={searchOptions} onChange={column => update({ column })} />
        <Input type="search" aria-label="검색어 입력" placeholder="검색어 입력" value={filters.query}
          onChange={event => update({ query: event.target.value })} />
        <Button variant="outline" aria-pressed={filters.missing}
          className="aria-pressed:bg-foreground aria-pressed:text-background"
          onClick={() => update({ missing: !filters.missing })}>결측만</Button>
      </div>
      {failed ? (
        <p role="alert" className="text-sm">원본을 불러오지 못했습니다. <Button variant="link" onClick={() => update({ page: filters.page })}>다시 시도</Button></p>
      ) : data ? (
        <PassengerTable data={data} caption="train.csv 원본" onPage={page => update({ page })} empty="검색 결과가 없습니다." />
      ) : <p role="status" className="text-sm text-muted-foreground">원본을 불러오는 중…</p>}
    </section>
  );
}
