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

const roles = [
  { name: "Builder", icon: Settings2, task: "배분 조건 구성", example: "CCTV 1,000대와 자치구별 배분 조건을 정리합니다." },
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
    </div>
  );
}
