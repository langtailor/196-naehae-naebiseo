// Seats and clickable floor areas use the original office illustration coordinates.
export const familySeats = [
  {
    name: "랭테일러", role: "총괄 매니저", room: "총괄실",
    intro: "교육, 도입 진단, PoC와 맞춤 제작을 총괄합니다.",
    icon: "/images/랭패밀리-아이콘/랭테일러-바늘.webp", href: "https://langtailor.com/",
    x: 835, y: 300, hair: "#403239", shirt: "#334768", style: "short", accessory: "tie",
    color: "#09524b", path: "M610 106 L835 0 1060 106 1045 280 910 350 755 350 630 280 Z",
  },
  {
    name: "랭컷", role: "영상제작", room: "영상 제작실",
    intro: "영상 기획부터 나레이션, 자막, 숏폼 제작을 맡습니다.",
    icon: "/images/랭패밀리-아이콘/랭컷-가위.webp", href: "https://langcut.com/",
    x: 1110, y: 667, hair: "#382836", shirt: "#cc6640", style: "cap", accessory: "camera",
    color: "#314e73", path: "M1470 610 L1240 535 1070 510 920 610 1200 785 Z",
  },
  {
    name: "랭쿡", role: "요리사", room: "레시피 주방",
    intro: "반복해서 쓸 수 있는 AI 개발 레시피를 정리합니다.",
    icon: "/images/랭패밀리-아이콘/랭쿡-쓰레드.webp", href: "https://langcook.com/",
    x: 521, y: 380, hair: "#834a30", shirt: "#fff7e2", style: "bun", accessory: "apron",
    color: "#aebb62", path: "M300 240 L610 106 630 280 647 365 500 410 455 450 305 335 Z",
  },
  {
    name: "랭킵", role: "AI 연구원", room: "AI 연구실",
    intro: "AI 모델을 실험하고 연구 결과를 강의와 학생 프로젝트에 활용합니다.",
    icon: "/images/랭패밀리-아이콘/랭킵-옷핀.webp", href: "https://langkeep.com/",
    x: 342, y: 515, hair: "#423346", shirt: "#467b9f", style: "short", accessory: "glasses",
    color: "#314e73", path: "M10 390 L300 240 305 335 455 450 500 410 600 510 755 610 470 785 10 530 Z",
  },
  {
    name: "랭폴더", role: "지식관리자", room: "자료실",
    intro: "로컬 문서와 프로젝트 지식을 정리합니다.",
    icon: "/images/랭패밀리-아이콘/랭폴더-줄자.webp", href: "https://langfolder.com/",
    x: 1400, y: 515, hair: "#36243a", shirt: "#328d8d", style: "bun", accessory: "glasses",
    color: "#a7bfd1", path: "M1360 248 L1660 390 1660 530 1470 610 1240 535 1260 420 1360 365 Z",
  },
  {
    name: "랭퀀트", role: "투자자", room: "분석실",
    intro: "시장 데이터와 투자 전략을 분석합니다.",
    icon: "/images/랭패밀리-아이콘/랭퀀트-과녁.webp", href: "https://langquants.com/",
    x: 1195, y: 396, hair: "#503936", shirt: "#347369", style: "bob", accessory: "tie",
    color: "#a7bfd1", path: "M1060 106 L1360 248 1360 365 1260 420 1240 535 1025 365 1045 280 Z",
  },
  {
    name: "내비서", role: "랭테일러 비서", room: "안내 데스크",
    intro: "랭테일러의 일정과 요청을 정리하고 담당자를 안내합니다.",
    icon: "/logo/langtailor-logo.webp", href: "/demo/mail",
    x: 837, y: 687, hair: "#2c2b3d", shirt: "#425276", style: "bob", accessory: "headset",
    color: "#c88b47", path: "M470 785 L755 610 920 610 1200 785 915 940 755 940 Z",
  },
] as const;
