export const langkeepUrl = "https://www.langkeep.com";

const media = "https://media.langtailor.com/2026/12/langkeep";
export const teacherImage = `${media}/practice-projects/eab7c-teaching-taylor.webp`;
export const studentImage = `${media}/student-projects/jgjxp-langkeep-student-project.webp`;

export const leadProjects = [
  { title: "AI 교육", subtitle: "직장인을 위한 생성형 AI 실무", detail: "무료 공개강의 · YouTube 공개 예정", path: "/showroom/generative-ai-practice", image: `${media}/practice-projects/t2iti-education.webp` },
  { title: "AI Career Agent", subtitle: "고용24 AI 취업지원", detail: "Open API × RAG × Agent", path: "/showroom/ai-career-agent", image: `${media}/practice-projects/pb5kg-career.webp` },
  { title: "AI VOC Agent", subtitle: "고객·영업 데이터 분석", detail: "VOC × RAG × Sales Agent", path: "/showroom/ai-voc-sales-agent", image: `${media}/practice-projects/9y7o5-voc.webp` },
  { title: "AI Investment Lab", subtitle: "금융데이터 분석·백테스팅", detail: "Data × Agent × Backtesting", path: "/showroom/ai-investment-lab", image: `${media}/practice-projects/wh5na-investment.webp` },
  { title: "AI Smart Factory", subtitle: "MES 기반 생산·품질 분석", detail: "MES × ML × RAG × Agent", path: "/showroom/ai-smart-factory", image: `${media}/practice-projects/nmq8z-factory.webp` },
  { title: "AI Learning Coach", subtitle: "기업 맞춤형 AI 교육", detail: "Private LLM × RAG × HRD", path: "/showroom/private-ai-learning-coach", image: `${media}/practice-projects/th7oj-coach.webp` },
];

export type StudentProject = {
  title: string;
  category: string;
  source: string;
  description: string;
  team?: string;
  award?: { label: string; path?: string };
  tags: string[];
  path: string;
  image: string;
  youtubeId?: string;
};

export const studentProjects: StudentProject[] = [
  {
    title: "국제개발협력 업무 자동화 AI 플랫폼", category: "플랫폼 제안", source: "개인 프로젝트",
    description: "국제개발협력 업무에서 문서와 입찰 제안서를 검토하고 용어를 찾는 일을 한곳에서 돕는 AI 플랫폼 제안입니다.",
    tags: ["RAG 지식 검색", "입찰 제안서 평가", "민감 정보 검출"],
    path: "/cases/oda-ai-platform", image: `${media}/student-projects/omsep-oda-ai-platform.webp`,
  },
  {
    title: "라이프 튜토리얼 — 생활법률 행동 훈련", category: "우수 프로젝트 #03", source: "GUIDED BUILD · 수강생 프로젝트",
    award: { label: "2026 KDT 해커톤 고용노동부 장관상" },
    description: "생활 속 법률 상황을 대화로 연습하고, 근로계약서의 확인 사항을 살펴보는 수강생 프로젝트입니다.",
    team: "Beyond Facade", tags: ["RAG", "대화 시뮬레이션", "OCR"],
    path: "/cases/kdt-hackathon-2026-life-tutorial", image: `${media}/student-projects/fyt64-life-tutorial.webp`, youtubeId: "XuaXGvNrjLo",
  },
  {
    title: "Arda — 채용 담당자를 돕는 AI 에이전트", category: "우수 프로젝트 #01", source: "GUIDED BUILD · 수강생 프로젝트",
    award: { label: "원티드 AI 해커톤 AI Championship 2026 인기상", path: "/activities/wanted-ai-championship-2026-award" },
    description: "지원자 서류 검토와 면접 준비, 채용 과정의 반복 업무를 돕는 수강생 프로젝트입니다.",
    team: "Team Seuk", tags: ["React", "FastAPI", "pgvector"],
    path: "/cases/arda", image: `${media}/student-projects/nsil2-arda.webp`, youtubeId: "03bVCRI8tdY",
  },
  {
    title: "CallGuard — 실시간 상담원 지원 AI", category: "우수 프로젝트 #05", source: "GUIDED BUILD · 수강생 프로젝트",
    description: "음성 인식과 근거 문서 검색으로 상담을 돕고, 개인정보 마스킹과 위험 발언 탐지로 상담원과 고객을 보호하는 수강생 프로젝트입니다.",
    team: "SOLIDBOB", tags: ["React", "FastAPI", "Elasticsearch", "LangGraph"],
    path: "/cases/callguard", image: `${media}/student-projects/dcvju-callguard.webp`, youtubeId: "pthzUnp3dCU",
  },
  {
    title: "Metabole — 서울 상권 창업 경고 리포트", category: "우수 프로젝트 #04", source: "GUIDED BUILD · 수강생 프로젝트",
    description: "서울 상권의 창업 위험 신호와 분석 리포트를 살펴보는 수강생 팀의 서비스 시연입니다.",
    team: "Beyond Facade", tags: ["공공데이터", "RAG", "FastAPI"],
    path: "/cases/metabole", image: `${media}/student-projects/4pxjk-metabole.webp`, youtubeId: "scGHicGaJmI",
  },
  {
    title: "SUPERSUB — 선수 매칭과 영상 분석", category: "우수 프로젝트 #02", source: "GUIDED BUILD · 수강생 프로젝트",
    description: "부족한 선수를 연결하고 경기 영상으로 동작을 살펴보는 수강생 팀의 서비스 시연입니다.",
    team: "SUPERSUB", tags: ["Next.js", "FastAPI", "영상 분석"],
    path: "/cases/supersub", image: `${media}/student-projects/7jn1v-supersub.webp`, youtubeId: "g5xvyBxsPHM",
  },
];
