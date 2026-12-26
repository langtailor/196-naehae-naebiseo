import {
  BookOpen, Boxes, Camera, ChartLine, CodeXml, Database, Film, GitPullRequest,
  ImageIcon, Landmark, Layers, Leaf, Mail, Notebook, Package, Zap,
  Send, ShieldCheck, Speech, Table2, Terminal, type LucideIcon,
} from "lucide-react";
import { aiCreation, aiDevelopment, aiToolGroups, qwen } from "./ai-tools";
import { dbaMenu } from "./dba-tools";
import { devTools, infraTools } from "./dev-tools";
import { langFolder } from "./langfolder";
import { brainSeat, cookSeat, cutSeat, familySeats, keepSeat, quantSeat } from "@/components/family-office";

export type ToolLink = readonly [string, string, string | LucideIcon, string?];
export type ToolGroup = readonly [string, readonly ToolLink[]];

const brands = {
  Naebiseo: { href: "/", icon: "/logo/langtailor-logo.webp" },
  LangTailor: familySeats[0],
  LangCook: cookSeat,
  LangCut: cutSeat,
  LangKeep: keepSeat,
  LangQuants: quantSeat,
  LangBrain: brainSeat,
};

export type Job = {
  ko: string;
  description: string;
  descriptionLink?: { text: string; href: string };
  family: [keyof typeof brands, string][];
  groups: readonly ToolGroup[];
  action?: { label: string } & (
    | { menu: string } | { href: string } | { access: "classroom" | "mail" | "student" }
  );
};

export function brandLink(name: keyof typeof brands) {
  return { href: brands[name].href, icon: brands.Naebiseo.icon };
}

const github = devTools[0];
const huggingFace = aiDevelopment[0];
const elevenLabs = aiCreation[0];
const mdn = ["MDN", "https://developer.mozilla.org/ko/", CodeXml] as const;
const python = ["Python", "https://docs.python.org/ko/3/", Terminal] as const;
const markdown = ["Markdown Guide", "https://www.markdownguide.org/", BookOpen] as const;
const review = ["GitHub 리뷰", "https://docs.github.com/en/pull-requests", GitPullRequest] as const;
const photos = ["사진 자료", [
  ["Unsplash", "https://unsplash.com/", Camera],
  ["Pexels", "https://www.pexels.com/", ImageIcon],
]] as const;
const market = ["시장 데이터", [
  ["TradingView", "https://www.tradingview.com/", ChartLine],
  ["한국거래소", "https://data.krx.co.kr/", Landmark],
]] as const;
const [portal, kosis, , ecos] = dbaMenu.groups[1][1];
const economy = ["경제 통계", [ecos, kosis]] as const;
const classroom = { label: "강의실 입장", access: "classroom" } as const;
export const projectAction = { label: "실습 프로젝트 보기", href: "https://www.naebiseo.com/projects" } as const;
export const studentProjectAction = { label: "수강생 프로젝트 보기", href: "/student-projects" } as const;

export const loungeUtilities: Job["family"] = [["Naebiseo", "에이전트 라운지"]];

export const jobs = {
  Developer: {
    ko: "소프트웨어 개발자",
    description: "프로그램을 설계하고 코드를 작성해 문제를 해결합니다. 개발 지식 검색에서 강의 영상과 예제 코드를 찾아보세요.",
    family: [["LangTailor", "AI 제품 개발과 교육"]],
    groups: [
      ["스프링(자바)", [
        ["Spring 공식 사이트", "https://spring.io/", Leaf, "#438622"],
        ["프로젝트 생성", "https://start.spring.io/", Boxes],
        ["Spring 실습 가이드", "https://spring.io/guides/", BookOpen],
        ["Java 기초", "https://dev.java/learn/", CodeXml],
      ]],
      ["패스트(파이썬)", [
        ["FastAPI 공식 사이트", "https://fastapi.tiangolo.com/ko/", Zap, "#008575"],
        ["API 만들기", "https://fastapi.tiangolo.com/ko/tutorial/", CodeXml],
        python,
        ["Pydantic 데이터 검증", "https://docs.pydantic.dev/latest/", ShieldCheck],
      ]],
      ["닷넷(C#)", [
        [".NET 공식 사이트", "https://dotnet.microsoft.com/ko-kr/", Layers, "#6234b7"],
        ["C# 가이드", "https://learn.microsoft.com/ko-kr/dotnet/csharp/", BookOpen],
        ["ASP.NET Core", "https://dotnet.microsoft.com/ko-kr/apps/aspnet", Boxes],
        ["C 언어 별도 참고", "https://learn.microsoft.com/ko-kr/cpp/c-language/c-language-reference?view=msvc-170", CodeXml],
      ]],
      ["넥스트(리액트)", [
        ["Next.js 공식 사이트", "https://nextjs.org/", CodeXml],
        ["Next.js 문서", "https://nextjs.org/docs", BookOpen],
        ["웹 앱 만들기", "https://nextjs.org/learn", Terminal],
        ["React 기초", "https://ko.react.dev/learn", Boxes],
      ]],
    ],
    action: { label: "개발 지식 검색", menu: "development-search" },
  },
  Messenger: {
    ko: "메일 관리자",
    description: "이메일 발송과 수신 상태를 관리합니다. 내비서에서는 강사가 메일 목록을 확인하고 새 메일을 작성할 수 있습니다.",
    family: [],
    groups: [["메일 서비스", [["Gmail", "https://mail.google.com/", Mail]]], ["발송 도구", [["Resend", "https://resend.com/", Send]]]],
    action: { label: "메일 관리", access: "mail" },
  },
  Instructor: {
    ko: "AI 강사",
    description: "AI 활용 방법을 가르치고 수강생의 실습을 돕습니다. 강의실에 들어가 팀원과 프로젝트를 진행해 보세요.",
    family: [["Naebiseo", "실시간 강의실과 팀 실습"], ["LangTailor", "AI 교육과 프로젝트 설계"]],
    groups: [["개발 문서", [python, mdn]], ["학습 자료", [markdown, huggingFace]]],
    action: classroom,
  },
  QA: {
    ko: "품질 보증 담당자",
    description: "프로젝트가 목표에 맞게 동작하는지 살펴보고 개선점을 제안합니다. 실습 예제를 골라 코드와 결과를 비교해 보세요.",
    family: [["Naebiseo", "실습 프로젝트 모음"]],
    groups: [["프로젝트", [github]], ["코드 검토", [review]]],
    action: projectAction,
  },
  Architect: {
    ko: "시스템 아키텍트 · PMO",
    description: "프로젝트 관리 조직(PMO)에서 여러 팀이 함께 쓸 시스템 구조와 설계 기준을 정합니다. 설계가 바뀌면 어떤 팀의 일정에 영향이 있는지 확인하고, 결정한 이유와 남은 위험을 기록합니다.",
    family: [["LangBrain", "설계 결정과 프로젝트 지식 관리"]],
    groups: [
      ["시스템 설계", [
        ["C4 Model", "https://c4model.com/", Boxes],
        ["Mermaid Live", "https://mermaid.live/", GitPullRequest],
      ]],
      ["일정과 이슈 관리", [
        ["Jira", "https://www.atlassian.com/software/jira", Table2],
        ["GitHub Projects", "https://docs.github.com/en/issues/planning-and-tracking-with-projects", BookOpen],
      ]],
    ],
  },
  Announcer: {
    ko: "아나운서",
    description: "대본을 다듬고 내용에 맞는 목소리와 속도로 내레이션을 녹음합니다. 글을 음성으로 바꾸는 도구를 비교해 보세요.",
    family: [["LangCut", "영상 내레이션과 자막"]],
    groups: [["음성 제작", [elevenLabs]], ["음성 합성", [["Google TTS", "https://cloud.google.com/text-to-speech", Speech]]]],
  },
  "Record Manager": {
    ko: "기록관리자",
    description: "메모와 문서에 제목과 분류를 붙여 다시 찾기 쉽게 정리합니다. 마크다운으로 노트를 작성하는 법을 알아보세요.",
    family: [["LangKeep", "마크다운 노트와 개인 기록"]],
    groups: [["작성 방법", [markdown]], ["노트 도구", [["Obsidian", "https://obsidian.md/", Notebook], ["Notion", "https://www.notion.com/", BookOpen]]]],
  },
  DBA: {
    ko: "데이터베이스 관리자",
    description: "데이터를 저장할 표를 설계하고 접근 권한과 백업을 관리합니다. 공개 데이터를 골라 조회 연습에 활용해 보세요.",
    family: [["LangCook", "데이터베이스 개발 레시피"]],
    groups: dbaMenu.groups,
  },
  "Quant Trader": {
    ko: "퀀트 트레이더",
    description: "가격과 거래량을 분석하고 정해진 규칙으로 매매하는 전략을 연구합니다. 시장 데이터와 경제 지표를 비교해 보세요.",
    family: [["LangQuants", "금융 데이터 분석과 자동매매 연구"]],
    groups: [market, economy],
  },
  "Data Engineer": {
    ko: "데이터 엔지니어",
    description: "문서와 표에서 필요한 값을 추출하고 오류를 정리해 AI가 읽기 좋은 마크다운이나 CSV로 바꿉니다. 여기서는 파일을 업로드할 수 있습니다.",
    family: [["LangKeep", "변환한 자료의 기록과 지식 관리"]],
    groups: [["개발 도구", [["pandas", "https://pandas.pydata.org/", Table2], huggingFace]], ["데이터셋", [["Kaggle", "https://www.kaggle.com/", Database], portal]]],
    action: { label: "파일 업로드", href: langFolder.uploadHref },
  },
  "Video Creator": {
    ko: "영상 제작자",
    description: "장면을 기획하고 영상에 목소리와 자막을 더합니다. 이미지 생성부터 영상 편집까지 필요한 도구를 찾아보세요.",
    family: [["LangCut", "AI 영상과 숏폼 제작"]],
    groups: [["생성 도구", [["ComfyUI", "https://www.comfy.org/", Boxes], huggingFace]], ["편집과 음성", [["FFmpeg", "https://ffmpeg.org/", Film], elevenLabs]]],
  },
  DevOps: {
    ko: "데브옵스 엔지니어",
    description: "서버를 관리하고 프로그램이 같은 환경에서 실행되도록 준비합니다. 코드 변경부터 배포까지 자동화하는 도구를 살펴보세요.",
    family: [["LangCook", "서버와 배포 설정 레시피"]],
    groups: [["개발 도구", [...devTools, ["GitHub Actions", "https://github.com/features/actions", "github.svg"]]], ["인프라", infraTools]],
  },
  "Component Engineer": {
    ko: "컴포넌트 엔지니어",
    description: "여러 프로젝트에서 다시 쓸 수 있는 화면과 기능을 만듭니다. 프롬프트와 AI 작업 지침인 스킬도 함께 정리합니다.",
    family: [["LangCook", "컴포넌트와 개발 레시피"]],
    groups: [["코드와 UI", [github, ["shadcn/ui", "https://ui.shadcn.com/", Boxes]]], ["패키지", [["npm 문서", "https://docs.npmjs.com/", Package], ["PyPI", "https://pypi.org/", Package]]]],
  },
  "AI Engineer": {
    ko: "AI 엔지니어",
    description: "언어 모델이 관련 문서를 찾아 답하는 검색 증강 생성(RAG)과 여러 작업을 수행하는 AI 에이전트를 개발합니다.",
    family: [["LangBrain", "개인 지식과 AI를 연결하는 세컨드 브레인"]],
    groups: [
      ["모델과 실행", [huggingFace, ["Ollama", "https://ollama.com/", "ollama.svg"]]],
      ["AI 개발", [qwen]],
    ],
  },
  "AI Specialist": {
    ko: "AI 활용 전문가",
    description: "작업에 맞는 AI 도구를 고르고 결과를 비교합니다. 같은 질문을 여러 모델에 입력해 답변의 차이를 살펴보세요.",
    family: [["LangCut", "AI 영상과 숏폼 제작"]],
    groups: aiToolGroups,
  },
  Photographer: {
    ko: "사진작가", description: "행사와 일상의 장면을 촬영하고 콘텐츠에 쓸 사진을 고릅니다.",
    family: [["LangCut", "사진과 영상 콘텐츠"]], groups: [photos, ["이미지 제작", [aiCreation[1]]]],
  },
  "Market Analyst": {
    ko: "시장 분석가", description: "시장 가격과 경제 통계를 비교하고 변화의 원인을 조사합니다.",
    family: [["LangQuants", "시장 데이터 분석"]], groups: [market, economy],
  },
  Students: {
    ko: "수강생", description: "강의 내용을 실습하고 팀원들과 결과물을 만듭니다. 수강생 프로젝트에서 실습 주제를 살펴보세요.",
    descriptionLink: { text: "수강생 프로젝트", href: studentProjectAction.href },
    family: loungeUtilities, groups: [], action: { label: "강의실 입장", access: "student" },
  },
  "Security Engineer": {
    ko: "보안 담당자",
    description: "계정 권한과 소프트웨어 업데이트를 점검하고 보안 사고에 대응합니다. 팀 프로젝트에서 누가 자료를 읽고 수정할 수 있는지 확인하고, 바꿔야 할 권한을 기록해 보세요.",
    family: [["LangKeep", "보안 점검 목록과 조치 이력 기록"]],
    groups: [
      ["보안 가이드", [
        ["OWASP Top 10", "https://top10.owasp.org/", ShieldCheck],
        ["NIST CSF", "https://www.nist.gov/cyberframework", BookOpen],
      ]],
      ["보안 공지", [
        ["KISA 보호나라", "https://www.krcert.or.kr/", ShieldCheck],
        ["GitHub 보안 권고", "https://github.com/advisories", Database],
      ]],
    ],
  },
  "App Developer": {
    ko: "모바일 앱 개발자",
    description: "휴대폰에서 데이터를 한눈에 볼 수 있도록 화면과 터치 동작을 설계합니다. 랭퀀트의 시세 화면을 예로 들어, 데이터가 늦게 도착하거나 연결이 끊겼을 때 보여줄 화면을 생각해 보세요.",
    family: [["LangQuants", "금융 데이터와 시세 분석 앱"]],
    groups: [
      ["모바일 화면 구현", [
        ["Android", "https://developer.android.com/", CodeXml],
        ["SwiftUI", "https://developer.apple.com/documentation/swiftui/", BookOpen],
      ]],
      ["개발과 출시", [
        ["Flutter", "https://docs.flutter.dev/", Boxes],
        ["Google Play", "https://play.google.com/console/about/", Package],
      ]],
    ],
  },
  "Game Developer": {
    ko: "게임 개발자",
    description: "캐릭터의 움직임과 충돌, 점수 규칙을 코드로 만듭니다. 점프하는 게임을 만든다면 점프 높이와 장애물 간격을 바꿔 가며 난이도를 조절해 보세요.",
    family: [["LangCook", "재사용할 개발 예제와 컴포넌트"]],
    groups: [
      ["게임 엔진", [
        ["Godot", "https://docs.godotengine.org/en/stable/", BookOpen],
        ["Unity Learn", "https://learn.unity.com/", Boxes],
      ]],
      ["그래픽과 출시", [
        ["Kenney", "https://www.kenney.nl/assets", ImageIcon],
        ["Google Play", "https://play.google.com/console/about/", Package],
      ]],
    ],
  },
  "Frontend Developer": {
    ko: "프론트엔드 개발자",
    description: "React 같은 도구로 사용자가 직접 누르고 입력하는 웹 화면을 개발합니다. 버튼을 눌렀을 때 서버에서 데이터를 받아 화면에 보여주고, 불러오는 중이거나 실패했을 때의 화면도 만들어 보세요.",
    family: [["LangCook", "재사용할 화면 컴포넌트"]],
    groups: [
      ["화면 개발", [
        ["React", "https://ko.react.dev/", CodeXml],
        ["Next.js", "https://nextjs.org/docs", Layers],
      ]],
      ["언어와 테스트", [
        ["TypeScript", "https://www.typescriptlang.org/docs/", BookOpen],
        ["Playwright", "https://playwright.dev/", ShieldCheck],
      ]],
    ],
  },
  Publisher: {
    ko: "웹 퍼블리셔",
    description: "디자인 시안을 HTML과 CSS로 구현합니다. 화면을 좁혀도 글과 버튼이 겹치지 않는지, 키보드만으로 메뉴를 열고 닫을 수 있는지 확인해 보세요.",
    family: [["LangCook", "재사용할 화면 컴포넌트"]],
    groups: [
      ["화면 구현", [mdn, ["Tailwind CSS", "https://tailwindcss.com/docs/responsive-design", CodeXml]]],
      ["호환성과 접근성", [
        ["Can I use", "https://caniuse.com/", Table2],
        ["W3C WAI", "https://www.w3.org/WAI/tutorials/", BookOpen],
      ]],
    ],
  },
  "Lounge Guide": {
    ko: "라운지 안내 로봇", description: "라운지에서 만날 수 있는 직무와 실습 주제를 안내합니다. 캐릭터를 선택해 업무와 도구를 살펴보세요.",
    family: [["Naebiseo", "에이전트 라운지"]], groups: [["개발 입문", [python]], ["기록 방법", [markdown]]], action: projectAction,
  },
  "IoT Engineer": {
    ko: "사물인터넷 엔지니어",
    description: "센서와 기기를 네트워크에 연결해 데이터를 주고받도록 합니다. 아두이노로 온도를 측정하고 라즈베리 파이에서 측정값을 모아 웹 화면에 표시해 보세요.",
    family: [["LangCook", "개발 부품과 예제"]],
    groups: [
      ["라즈베리 파이", [
        ["Raspberry Pi", "https://www.raspberrypi.com/", Boxes],
        ["공식 문서", "https://www.raspberrypi.com/documentation/", BookOpen],
        ["실습 프로젝트", "https://projects.raspberrypi.org/en/", CodeXml],
      ]],
      ["아두이노", [
        ["Arduino", "https://www.arduino.cc/", Boxes],
        ["공식 문서", "https://docs.arduino.cc/", BookOpen],
        ["LED 깜빡이기", "https://docs.arduino.cc/built-in-examples/basics/Blink/", CodeXml],
      ]],
    ],
  },
} satisfies Record<string, Job>;
export type JobTitle = keyof typeof jobs;
