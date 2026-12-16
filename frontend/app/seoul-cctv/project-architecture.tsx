import { ArrowDown, Folder, GitFork, Layers, ListChecks, Settings2 } from "lucide-react";

const folders = {
  builder: ["allocation_builder.py"],
  strategy: [
    "allocation_strategy.py",
    "equal_strategy.py",
    "proportional_strategy.py",
    "weighted_strategy.py",
    "greedy_strategy.py",
    "integer_programming_strategy.py",
  ],
  handler: ["allocation_handler.py", "budget_handler.py", "constraint_handler.py", "fairness_handler.py"],
  model: ["seoul_model.py", "allocation_request.py", "allocation_result.py"],
  service: ["analysis_service.py", "allocation_service.py", "seoul_service.py"],
  controller: ["seoul_controller.py"],
};

const additions = `backend/seoul/
├── adapter/
│   ├── geocoding_adapter.py
│   └── google_maps_adapter.py
└── service/
    ├── extract_service.py
    ├── preprocessing_service.py
    ├── geocoding_service.py
    ├── aggregation_service.py
    └── visualization_service.py`;

const roles = [
  { name: "Builder", icon: Settings2, task: "배분 조건 구성", example: "05의 치안 수요 점수와 총 1,000대, 구별 10~150대 조건을 묶습니다." },
  { name: "Strategy", icon: GitFork, task: "배분 알고리즘 실행", example: "균등 배분이나 인구 비례 배분 등 선택한 방식으로 구별 대수를 계산합니다." },
  { name: "Handler", icon: ListChecks, task: "제약조건 검증", example: "배분안이 예산과 자치구별 제한, 형평성 기준을 충족하는지 확인합니다." },
];

export function ProjectArchitecture() {
  return (
    <div className="grid gap-4 break-keep lg:grid-cols-[2fr_3fr]">
      <section className="min-w-0 rounded-2xl border p-3 sm:p-5">
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <Folder aria-hidden className="size-5 text-primary" />
          백엔드 폴더 설계안
        </h3>
        <code className="text-sm font-semibold">backend/seoul/</code>
        <div className="mt-2 ml-1 border-l pl-3">
          {Object.entries(folders).map(([folder, files]) => (
            <details key={folder} open>
              <summary className="cursor-pointer py-1 font-mono text-sm font-semibold marker:text-primary hover:underline">
                {folder}/
              </summary>
              <ul className="ml-1.5 border-l pl-3 font-mono text-xs leading-5 break-all text-muted-foreground sm:text-[13px]">
                {files.map(file => <li key={file}>{file}</li>)}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section className="min-w-0 rounded-2xl border p-3 sm:p-5">
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <Layers aria-hidden className="size-5 text-primary" />
          호출 흐름
        </h3>
        <div className="text-center">
          <div className="rounded-2xl bg-secondary p-3 font-semibold">Next.js</div>
          <ArrowDown aria-hidden className="mx-auto my-2 size-4 text-muted-foreground" />
          <div className="rounded-2xl border bg-muted p-3">
            <p className="font-semibold">SeoulController</p>
            <p className="text-sm text-muted-foreground">API 요청 및 응답</p>
          </div>
          <ArrowDown aria-hidden className="mx-auto my-2 size-4 text-muted-foreground" />
          <div className="rounded-2xl bg-primary/10 p-3">
            <p className="font-semibold text-primary">SeoulService · Facade</p>
            <p className="mt-1 text-sm">하나의 요청을 받아 조건 구성부터 결과 검증까지 조율합니다.</p>
          </div>
        </div>
        <ul className="ml-3 border-l pl-4 sm:ml-6 sm:pl-6">
          {roles.map(({ name, icon: Icon, task, example }) => (
            <li key={name} className="relative pt-3 before:absolute before:top-9 before:right-full before:w-4 before:border-t sm:before:w-6">
              <div className="rounded-2xl border bg-muted p-3">
                <h4 className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
                  <Icon aria-hidden className="size-4 text-primary" />
                  {name}
                  <span className="text-muted-foreground">{task}</span>
                </h4>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">{example}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="min-w-0 space-y-3 rounded-2xl border p-4 text-sm leading-6 lg:col-span-2">
        <h3 className="font-semibold">03 선택 실습을 연결할 때 · Adapter</h3>
        <div className="grid gap-4 lg:grid-cols-2">
          <pre className="overflow-x-auto rounded-2xl bg-neutral-800 p-4 text-xs leading-6 text-neutral-100 sm:text-sm"><code>{additions}</code></pre>
          <p>경찰서 이름으로 위치를 조회할 때만 이 파일들을 추가합니다. GeocodingService는 GeocodingAdapter에 조회를 요청하고, GoogleMapsAdapter는 결과를 주소·위도·경도로 정리합니다. 카카오맵이나 네이버 지도로 바꿀 때도 어댑터만 교체하면 집계와 배분 로직을 유지할 수 있습니다.</p>
        </div>
      </section>
    </div>
  );
}
