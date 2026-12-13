import { useState } from "react";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Choice, labels } from "./titanic-tables";

const scales = {
  nominal: { name: "명목", english: "Nominal", group: "범주형", example: "순서 없이 구분합니다. 승객 번호는 숫자여도 식별자입니다." },
  ordinal: { name: "서열", english: "Ordinal", group: "범주형", example: "순서를 비교합니다. 객실 등급 간 차이가 같다고 가정하지 않습니다." },
  interval: { name: "등간", english: "Interval", group: "수치형", example: "간격은 같지만 0이 부재를 뜻하지 않습니다. 섭씨 20°C는 10°C보다 10°C 높습니다." },
  ratio: { name: "비율", english: "Ratio", group: "수치형", example: "절대적인 0이 있어 배수를 비교합니다. 운임 20은 운임 10의 두 배입니다." },
};

export type Scale = keyof typeof scales;
export type ClassScale = "ordinal" | "nominal";

export function ScaleLabel({ scale }: { scale: Scale }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5">
      <span>{scales[scale].name}</span>
      <span className="text-xs text-muted-foreground">{scales[scale].group}</span>
    </span>
  );
}

export function ScaleSettings({ value, excluded, disabled, onSave }: {
  value: ClassScale;
  excluded: boolean;
  disabled: boolean;
  onSave: (scale: ClassScale) => void;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <Dialog onOpenChange={open => { if (open) setDraft(value); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={disabled}>
          <Settings2 aria-hidden /> 측정 척도 설정
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto break-keep p-5 sm:max-w-xl sm:p-6">
        <DialogHeader className="text-left">
          <DialogTitle>측정 척도 설정</DialogTitle>
          <DialogDescription>스티븐스의 네 가지 척도 · 명–서–등–비 (NOIR)</DialogDescription>
        </DialogHeader>
        <dl className="divide-y text-sm">
          {Object.values(scales).map(({ name, english, group, example }) => (
            <div key={name} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
              <dt className="font-semibold">{name} ({english}) <span className="text-xs font-normal text-muted-foreground">{group}</span></dt>
              <dd className="text-muted-foreground">{example}</dd>
            </div>
          ))}
        </dl>
        <section className="space-y-3 rounded-2xl border p-4 text-sm">
          <h3 className="font-semibold">객실 등급(Pclass)을 어떻게 비교할까요?</h3>
          <Choice label="객실 등급 분석 척도" value={draft} disabled={excluded}
            options={{ ordinal: "서열 · 등급 순서 반영", nominal: "명목 · 그룹만 구분" }}
            onChange={next => setDraft(next === "nominal" ? "nominal" : "ordinal")} />
          <p className="leading-relaxed text-muted-foreground" aria-live="polite">
            {excluded ? "객실 등급이 제외되어 있습니다. 진단 표에서 객실 등급을 선택하면 설정할 수 있습니다."
              : draft === "ordinal" ? "1등석부터 3등석까지 등급 순서에 따라 생존율이 달라지는지 살펴봅니다."
              : "세 객실을 독립된 그룹으로 보고, 등급 순서를 가정하지 않고 그룹별 생존율을 비교합니다."}
          </p>
        </section>
        <p className="text-xs text-muted-foreground">원본 값은 유지됩니다. 전처리 적용 시 선택한 분석 척도가 결과에 반영됩니다.</p>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline">취소</Button></DialogClose>
          <DialogClose asChild>
            <Button className="bg-foreground text-background hover:bg-foreground/85" onClick={() => onSave(draft)}>확인</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function FeatureScales({ features }: { features: Record<string, Scale> }) {
  return (
    <details className="rounded-2xl border p-4 text-sm">
      <summary className="cursor-pointer font-medium">
        피처별 분석 척도{features.Pclass && ` · 객실 등급은 ${scales[features.Pclass].name}척도로 적용`}
      </summary>
      <dl className="mt-3 grid gap-2">
        {Object.entries(scales).map(([key, scale]) => {
          const columns = Object.keys(features).filter(column => features[column] === key);
          if (!columns.length) return null;
          return (
            <div key={key} className="grid gap-1 sm:grid-cols-[8rem_1fr]">
              <dt className="font-medium">{scale.name} · {columns.length}개</dt>
              <dd className="break-keep text-muted-foreground">{columns.map(column => labels[column]).join(", ")}</dd>
            </div>
          );
        })}
      </dl>
    </details>
  );
}
