import { useState } from "react";
import { RotateCcw, Send, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { api } from "@/lib/api";

type AllocationStrategy = "equal" | "proportional" | "weighted" | "greedy" | "integer_programming" | "genetic";
type SliderName = "total" | "minimum" | "maximum";

interface AllocationParams {
  year: number;
  total: number;
  minimum: number;
  maximum: number;
  strategy: AllocationStrategy;
}

const DEFAULT_YEAR = 2027;
const DEFAULT_STRATEGY: AllocationStrategy = "integer_programming";
const DEFAULT_SLIDERS: Record<SliderName, number> = { total: 1000, minimum: 10, maximum: 150 };

const sliders: { name: SliderName; label: string; min: number; max: number; step: number }[] = [
  { name: "total", label: "신규 설치 목표(대)", min: 1, max: 5000, step: 1 },
  { name: "minimum", label: "자치구별 최소(대)", min: 0, max: 200, step: 1 },
  { name: "maximum", label: "자치구별 최대(대)", min: 1, max: 200, step: 1 },
];

const strategies: { value: AllocationStrategy; label: string }[] = [
  { value: "equal", label: "균등 배분" },
  { value: "proportional", label: "비례 배분" },
  { value: "weighted", label: "가중치 배분" },
  { value: "greedy", label: "탐욕 알고리즘" },
  { value: "integer_programming", label: "정수계획법" },
  { value: "genetic", label: "유전 알고리즘" },
];

const strategyLabel = (value: AllocationStrategy) => strategies.find(item => item.value === value)?.label ?? value;

export function SimulationForm() {
  const [values, setValues] = useState(DEFAULT_SLIDERS);
  const [strategy, setStrategy] = useState<AllocationStrategy>(DEFAULT_STRATEGY);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const clearMessage = () => {
    setMessage("");
    setFailed(false);
  };

  return (
    <form
      aria-label="CCTV 배분 조건"
      className="mb-5 space-y-4 rounded-2xl border bg-muted p-4 text-sm break-keep sm:p-5"
      onChange={clearMessage}
      onReset={() => {
        setValues(DEFAULT_SLIDERS);
        setStrategy(DEFAULT_STRATEGY);
        clearMessage();
      }}
      onSubmit={async event => {
        event.preventDefault();
        const year = Number(new FormData(event.currentTarget).get("year"));
        setPending(true);
        clearMessage();
        try {
          const result = await api<AllocationParams>("/seoul/allocation", { year, ...values, strategy });
          setMessage(`전송 완료 · ${result.year}년 · ${result.total.toLocaleString("ko-KR")}대 · 구별 ${result.minimum}~${result.maximum}대 · ${strategyLabel(result.strategy)}`);
        } catch (error) {
          setFailed(true);
          setMessage(error instanceof Error ? error.message : "요청을 처리하지 못했습니다.");
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <SlidersHorizontal aria-hidden className="size-4" />시뮬레이션 설정
        </h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs">입력 예시</span>
        <div className="ml-auto flex gap-2">
          <Button type="reset" size="sm" variant="outline" disabled={pending}><RotateCcw aria-hidden />초기화</Button>
          <Button type="submit" size="sm" disabled={pending}><Send aria-hidden />{pending ? "전송 중" : "전송"}</Button>
        </div>
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[6rem_repeat(3,minmax(0,1fr))_11rem]">
        <div className="space-y-2">
          <Label htmlFor="allocation-year">배분 연도</Label>
          <Input id="allocation-year" type="number" inputMode="numeric" name="year" defaultValue={DEFAULT_YEAR} min={1} max={9999} required />
        </div>
        {sliders.map(({ name, label, min, max, step }) => (
          <div key={name} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label id={`allocation-${name}-label`}>{label}</Label>
              <output aria-labelledby={`allocation-${name}-label`} className="tabular-nums font-semibold">
                {values[name].toLocaleString("ko-KR")}
              </output>
            </div>
            <div className="flex h-9 items-center">
              <Slider
                aria-label={label}
                value={[values[name]]}
                min={min}
                max={max}
                step={step}
                onValueChange={([value]) => {
                  setValues(current => ({ ...current, [name]: value }));
                  clearMessage();
                }}
              />
            </div>
          </div>
        ))}
        <div className="space-y-2">
          <Label htmlFor="allocation-strategy">배분 전략</Label>
          <Select value={strategy} onValueChange={value => {
            const next = strategies.find(item => item.value === value);
            if (next) setStrategy(next.value);
            clearMessage();
          }}>
            <SelectTrigger id="allocation-strategy" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {strategies.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">서울 25개 구 · 입력값만 확인하며 아래 지도는 바뀌지 않습니다.</p>
      <p role={failed ? "alert" : "status"} className={`rounded-2xl bg-card p-3 empty:hidden ${failed ? "text-destructive" : ""}`}>{message}</p>
    </form>
  );
}
