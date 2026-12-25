import productLab from "@/assets/product-lab.webp";
import { langFolder } from "@/lib/langfolder";

export const developerDesk = { x: 835, y: 251, workstation: productLab } as const;

export const quantSeat = {
  name: "랭퀀트", role: "자동매매", room: "자동매매실",
  intro: "시장 데이터를 분석하고 자동매매 전략을 설계합니다.",
  icon: "/images/랭패밀리-아이콘/랭퀀트-과녁.webp", href: "https://langquants.com/",
  x: 1178, y: 396, hair: "#503936", shirt: "#347369", style: "bob", accessory: "tie",
  color: "#a7bfd1", path: "M1060 106 L1360 248 1360 340 1315 365 1315 440 1215 505 1025 365 1025 280 1060 230 Z",
} as const;

export const folderSeat = {
  ...langFolder, role: "데이터 가공실", room: "데이터 가공실",
  intro: "RAG와 머신러닝에 필요한 데이터를 수집하고 전처리하는 공통 모듈입니다. 파일 업로드·다운로드, 문서 형식 변환과 분류를 맡습니다. 데이터를 프로파일링하고 정제해 랭브레인과 다른 모듈에 전달합니다.",
  x: 1400, y: 515, hair: "#36243a", shirt: "#2978c6", style: "bun", accessory: "glasses",
  color: "#246ac7", path: "M1360 248 L1660 390 1660 530 1470 610 1215 505 1315 440 1315 365 1360 340 Z",
} as const;

export const secretarySeat = {
  name: "내비서", role: "랭테일러 비서", room: "비서실",
  intro: "랭테일러의 일정과 요청을 정리하고 담당자를 안내합니다.",
  icon: "/logo/langtailor-logo.webp", href: "/admin/mail",
  x: 526, y: 401, hair: "#2c2b3d", shirt: "#425276", style: "bob", accessory: "headset",
  color: "#aebb62", path: "M300 240 L610 106 630 280 647 365 500 410 455 450 305 335 Z",
} as const;

export const cookSeat = {
  name: "랭쿡", role: "컴포넌트 조달실", room: "컴포넌트 조달실",
  intro: "제품 개발에 필요한 컴퓨터 부품과 기계 부품을 조달하고 재고를 관리합니다.",
  icon: "/images/랭패밀리-아이콘/랭쿡-쓰레드.webp", href: "https://langcook.com/",
  x: 578, y: 670, hair: "#834a30", shirt: "#347b94", style: "bun", accessory: "glasses",
  color: "#314e73", path: "M200 610 L415 515 600 510 755 610 470 785 Z",
} as const;

export const cutSeat = {
  name: "랭컷", role: "영상제작실", room: "영상제작실",
  intro: "영상 기획부터 나레이션, 자막, 숏폼 제작을 맡습니다.",
  icon: "/images/랭패밀리-아이콘/랭컷-가위.webp", href: "https://langcut.com/",
  x: 1053, y: 657, hair: "#382836", shirt: "#cc6640", style: "cap", accessory: "camera",
  color: "#314e73", path: "M1470 610 L1240 535 1070 510 920 610 1200 785 Z",
} as const;

export const keepSeat = {
  name: "랭킵", role: "AI 연구원", room: "AI 연구실",
  intro: "AI 모델을 실험하고 연구 결과를 강의와 학생 프로젝트에 활용합니다.",
  icon: "/images/랭패밀리-아이콘/랭킵-옷핀.webp", href: "https://langkeep.com/",
  x: 342, y: 515, hair: "#423346", shirt: "#467b9f", style: "short", accessory: "glasses",
  color: "#aebb62", path: "M10 390 L300 240 305 335 455 450 500 410 600 510 415 515 200 610 10 530 Z",
} as const;

export const brainSeat = {
  name: "랭브레인", brand: "LangBrain", role: "세컨드 브레인", room: "세컨드 브레인",
  tagline: "당신만의 세컨드 브레인",
  intro: "내 문서와 경험을 기억하고, 필요한 순간에 지식을 찾아 연결하는 맞춤형 개인 AI입니다.",
  icon: "/images/랭패밀리-아이콘/랭브레인.webp", href: "https://langbrains.com/",
  x: 835, y: 861, hair: "#362955", shirt: "#8254cd", style: "bob", accessory: "headset",
  color: "#8751bc", path: "M634 849 L669 745 723 724 748 705 922 705 983 740 998 745 1037 849 949 893 720 893 Z",
} as const;

// Seats and clickable floor areas use the original office illustration coordinates.
export const familySeats = [
  {
    name: "랭테일러", role: "제품 개발실", room: "제품 개발실",
    intro: "업무에 필요한 AI 제품을 설계하고, 시제품을 개발해 성능을 검증합니다.",
    icon: "/images/랭패밀리-아이콘/랭테일러-바늘.webp", href: "https://langtailor.com/",
    ...developerDesk,
    color: "#09524b", path: "M610 106 L835 0 1060 106 1045 280 910 350 755 350 630 280 Z",
  },
  cutSeat,
  cookSeat,
  keepSeat,
  folderSeat,
  quantSeat,
  secretarySeat,
  brainSeat,
] as const;
