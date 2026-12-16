import { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const fields = [
  { name: "year", label: "배분 연도", value: 2027, min: 1, max: 9999 },
  { name: "total", label: "신규 설치 목표(대)", value: 1000, min: 1 },
  { name: "minimum", label: "자치구별 최소(대)", value: 10, min: 0 },
  { name: "maximum", label: "자치구별 최대(대)", value: 150, min: 1 },
];

const strategies = ["균등 배분", "비례 배분", "가중치 배분", "탐욕 알고리즘", "정수계획법", "유전 알고리즘"];

export function SimulationForm() {
  const [strategy, setStrategy] = useState("정수계획법");
  const [message, setMessage] = useState("");

  return (
    <form
      aria-label="CCTV 배분 조건"
      className="mb-5 space-y-4 rounded-2xl border bg-muted p-4 text-sm break-keep sm:p-5"
      onChange={() => setMessage("")}
      onReset={() => {
        setStrategy("정수계획법");
        setMessage("");
      }}
      onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const total = Number(data.get("total"));
        const min = Number(data.get("minimum"));
        const max = Number(data.get("maximum"));
        if (min > max) {
          setMessage("자치구별 최소 대수를 최대 대수 이하로 설정해 주세요.");
        } else if (total < min * 25 || total > max * 25) {
          setMessage(`25개 구에 배분하려면 신규 설치 목표를 ${(min * 25).toLocaleString("ko-KR")}~${(max * 25).toLocaleString("ko-KR")}대 범위로 설정해 주세요.`);
        } else {
          setMessage(`입력 조건 · ${data.get("year")}년 · ${total.toLocaleString("ko-KR")}대 · 구별 ${min}~${max}대 · ${strategy}`);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <SlidersHorizontal aria-hidden className="size-4" />시뮬레이션 설정
        </h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs">입력 예시</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {fields.map(({ name, label, value, min, max }) => (
          <div key={name} className="space-y-2">
            <Label htmlFor={`allocation-${name}`}>{label}</Label>
            <Input id={`allocation-${name}`} type="number" inputMode="numeric" name={name} defaultValue={value} min={min} max={max} required />
          </div>
        ))}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="allocation-strategy">배분 전략</Label>
          <Select value={strategy} onValueChange={value => { setStrategy(value); setMessage(""); }}>
            <SelectTrigger id="allocation-strategy" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {strategies.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
        <p className="mr-auto text-xs leading-5 text-muted-foreground">서울 25개 구 · 입력값만 확인하며 아래 지도는 바뀌지 않습니다.</p>
        <Button type="reset" variant="outline"><RotateCcw aria-hidden />초기화</Button>
        <Button type="submit">조건 확인</Button>
      </div>
      <p role="status" className="rounded-2xl bg-card p-3 empty:hidden">{message}</p>
    </form>
  );
}
