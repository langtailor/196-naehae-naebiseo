export const langtailorUrl = "https://langtailor.com";

export type ActivityKind = "강의" | "개발" | "성과";
export type Activity = {
  kind: ActivityKind;
  title: string;
  start: string;
  end: string | null;
  path?: string;
  description?: string;
};

// 시작일 최신순으로 적고, 관련 성과는 해당 과정 바로 위에 둔다.
export const activities: Activity[] = [
  { kind: "강의", title: "LGU+ · 하이미디어 AI·클라우드 인재양성 과정", start: "2026-11", end: null, path: "/activities/lgu-himedia" },
  { kind: "성과", title: "원티드 AI 해커톤 AI Championship 2026 인기상 수상 · 본선 투표 1위", start: "2026-08-24", end: "2026-10-17", path: "/activities/wanted-ai-championship-2026-award" },
  { kind: "성과", title: "2026 제8회 K-디지털 트레이닝 해커톤 대회 고용노동부 장관상(우수상) 수상", start: "2026-06-22", end: "2026-09", path: "/activities/kdt-hackathon-2026-award" },
  { kind: "강의", title: "IBM * 레드햇 AX 과정 7기 · AI Transformation", start: "2026-04-29", end: "2026-10-27", path: "/activities/ax-academy-7" },
  { kind: "강의", title: "하이미디어 강남 AI · IBM·레드햇 선도기업 과정", start: "2025-09", end: "2026-10", description: "AI 에이전트, 하네스 엔진, AWS 리눅스 · IBM * 레드햇 AX 과정 7기 강의 병행" },
  { kind: "성과", title: "[삼정] ESG 데이터 활용 AX Academy with AI Agent 훈련성과", start: "2025-09-30", end: "2026-04-16", path: "/activities/kpmg-esg-training-results" },
  { kind: "강의", title: "ESG 데이터 활용 AX Academy with AI Agent", start: "2025", end: "2026-04", path: "/activities/kpmg-esg-ai-agent" },
  { kind: "강의", title: "네이버클라우드캠프 9기", start: "2024-02-14", end: "2024-08-19", path: "/activities/naver-cloud-camp-9" },
  { kind: "개발", title: "에이아이팜 · 연구소장", start: "2024-02", end: "2025-06", description: "AI 교육과정 개발 및 과제 연구 · 에이아이 아카데미 강의 병행" },
  { kind: "강의", title: "에이아이 아카데미 · 삼정·네이버 선도기업 개발자 양성", start: "2024-01", end: "2025-08", description: "프롬프트 엔지니어링, GPU/클라우드 환경에서의 모델 학습 · 에이아이팜 연구·개발 병행" },
  { kind: "개발", title: "에피스랩 · 개발책임", start: "2022-10", end: "2024-01", description: "AWS + AI 기업 솔루션 개발" },
  { kind: "개발", title: "에이아이팜 · 연구소장", start: "2020-03", end: "2022-09", description: "AI 교육과정 개발 및 과제 연구 · 에이아이 아카데미 강의 병행" },
  { kind: "강의", title: "에이아이 아카데미 · 혁신 성장 청년 집중양성 사업", start: "2020-03", end: "2022-10", description: "파이썬 기반 인공지능, CUDA, AWS, GCP, Tensorflow, Pytorch · 에이아이팜 연구·개발 병행" },
  { kind: "강의", title: "비트캠프 · 개발자 양성 국기과정 외", start: "2017-11", end: "2020-03", description: "Spring, JavaScript, jQuery, Android, Nodejs, React, Vuejs, Python, 인공지능, C, C++" },
  { kind: "강의", title: "한빛교육센터 · 개발자 양성 국기과정 외", start: "2015-10", end: "2017-11", description: "Spring, JavaScript, Android, Nodejs, C, C#, Python, 닷넷 프레임워크" },
  { kind: "강의", title: "아이티뱅크 · 개발자 양성 국기과정 외", start: "2015-04", end: "2015-10", description: "Java, JSP, 전자정부, HTML5" },
  { kind: "개발", title: "화이트윙시스템 · 기업 솔루션 개발", start: "2013-07", end: "2014-11", description: "OO통운, OO중공업, OO플래닛 솔루션 개발" },
  { kind: "개발", title: "엠지엠엘 · 업무 시스템 개발", start: "2012-01", end: "2013-07", description: "금융·제조 분야 업무 시스템 개발 참여" },
  { kind: "개발", title: "에이피물류 · 물류 시스템 유지보수", start: "2011-08", end: "2011-10", description: "OO레 오산 물류 시스템 보수" },
  { kind: "개발", title: "에이치앤지에스 · 물류 시스템 유지보수", start: "2010-06", end: "2011-07", description: "OO레 수원 물류 시스템 유지보수" },
  { kind: "개발", title: "쿠키뷰 · 웹 서비스·쇼핑몰 개발", start: "2007-02", end: "2010-05", description: "웹 서비스 및 온라인 쇼핑몰 개발" },
  { kind: "개발", title: "사내 그룹웨어 전산시스템 개발", start: "2006-06", end: "2007-01" },
  { kind: "개발", title: "OO피스 · 쇼핑몰 개발", start: "2003-08", end: "2006-04", description: "온라인 쇼핑몰 개발 및 운영" },
];

export type Course = {
  title: string;
  provider: string;
  period: string;
  current?: boolean;
  description: string;
  path: string;
  posterColor: string;
  poster: { src: string; width: number; height: number; alt: string };
};

const media = "https://media.langtailor.com";

export const courses: Course[] = [
  {
    title: "LGU+ · 하이미디어 AI·클라우드 인재양성 과정", current: true,
    provider: "LG유플러스 · 하이미디어아카데미 · K-Digital Training · AI Native · Cloud · AIOps",
    period: "2026.11 ~ 진행 중", path: "/activities/lgu-himedia",
    description: "AI Native 개발자, 클라우드 인프라, 심화 AI Agent, Cloud&AIOps 네 교육과정의 커리큘럼과 프로젝트를 소개합니다.",
    posterColor: "#f80290",
    poster: { src: `${media}/public/activites/lgu_himedia.webp`, width: 2172, height: 724, alt: "LGU+ · 하이미디어 AI·클라우드 인재양성 과정" },
  },
  {
    title: "IBM * 레드햇 AX 과정", provider: "IBM × Red Hat · 7기",
    period: "2026.04.29 ~ 2026.10.27", path: "/activities/ax-academy-7",
    description: "7기 수강생을 위한 1강부터 30강까지의 강의 노트와 학습 자료를 모았습니다. 필요한 강의를 선택해 바로 이동하세요.",
    posterColor: "#071c28",
    poster: { src: `${media}/2026/09/academy/vtmtv-class-ibm-hero.webp`, width: 1561, height: 1008, alt: "IBM * 레드햇 AX 과정 · 하이미디어 강남 AI 캠퍼스 · 2026.04.29~2026.10.27" },
  },
  {
    title: "네이버클라우드캠프 9기", provider: "네이버클라우드 · 비트캠프 · 클라우드 기반 AIaaS 개발자 양성과정",
    period: "2024.02.14 ~ 2024.08.19", path: "/activities/naver-cloud-camp-9",
    description: "클라우드·웹·모바일 개발 분야의 실무 역량을 기르고, 프로젝트 중심 수업과 현업 실무진의 강의·멘토링을 연결한 교육과정입니다.",
    posterColor: "#071c28",
    poster: { src: `${media}/2026/09/academy/pqcfk-naver-cloud-camp-banner.webp`, width: 1440, height: 963, alt: "네이버클라우드캠프 · 네이버클라우드 기반 AIaaS 개발자 양성과정" },
  },
  {
    title: "ESG 데이터 활용 AX Academy with AI Agent", provider: "삼정KPMG · 하이미디어아카데미 · ESG 데이터 활용 AI Agent 시스템 개발",
    period: "2025년 ~ 2026년 4월까지(3과정)", path: "/activities/kpmg-esg-ai-agent",
    description: "ESG 데이터 이해부터 웹 개발, AI Agent, 클라우드 운영과 팀 프로젝트까지 연결하는 교육과정입니다.",
    posterColor: "#071c28",
    poster: { src: `${media}/2026/10/academy/ygz33-kpmg-automation-hero.webp`, width: 1902, height: 827, alt: "삼정KPMG TechLAB · ESG 경영지원 데이터 분석 및 보고서 자동화 과정" },
  },
];
