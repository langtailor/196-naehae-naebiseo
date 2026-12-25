import robot from "@/assets/lab-android.webp";

export const projects = [
  {
    name: "타이타닉",
    title: "내가 1912년에 타이타닉에 탑승했다면 살아남았을까?",
    category: "머신러닝",
    image: "/images/타이타닉/titanic-line-art.webp",
    icon: "/images/타이타닉/titanic-icon.png",
    description: "타이타닉 승객의 정보를 바꿔 생존 여부를 모의 예측하고, 머신러닝 모델별 정확도를 비교해 보세요.",
    tags: ["승객 데이터", "생존 예측", "모델 비교"],
    href: "/titanic",
  },
  {
    name: "서울 CCTV",
    title: "내가 서울시장이라면 CCTV 1,000대를 어디에 배분할까?",
    category: "데이터 분석",
    image: "/images/seoul-cctv.png",
    icon: "/images/seoul-data/CCTV.png",
    description: "서울시 자치구별 범죄 발생 현황과 경찰서별 검거 지표를 분석하고, Folium으로 지도에 시각화해 보세요.",
    tags: ["Python", "Folium", "공공데이터"],
    href: "/seoul-cctv",
  },
  {
    name: "페르소나",
    title: "AI는 나에 대해 얼마나 알 수 있을까?",
    category: "규칙 기반 AI",
    image: "/images/사주한입/saju-line-art.webp",
    icon: "/images/사주한입/사주-아이콘.png",
    description: "사주팔자부터 성격 유형, 타로, 궁합까지 다양한 알고리즘과 생성형 AI를 결합해 나를 탐색해 보세요.",
    tags: ["Rule Engine", "Gemini API", "PWA"],
    href: "/persona",
  },
  {
    name: "로컬 LLM",
    title: "질문을 바꾸면 로컬 LLM의 답도 달라질까?",
    category: "생성형 AI",
    image: "/images/persona/09-self-discovery.webp",
    icon: robot,
    description: "로컬 언어 모델에 같은 질문을 해 보세요. 답변의 길이나 독자를 지정했을 때 설명이 어떻게 달라지는지 비교해 보세요.",
    tags: ["로컬 LLM", "프롬프트", "답변 비교"],
    href: "/local-llm",
  },
];
