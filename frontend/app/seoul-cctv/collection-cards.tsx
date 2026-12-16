import Image from "next/image";
import { Bell } from "lucide-react";
import { CardActionLabel, cardActionClass, ProjectCard } from "@/components/project-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const sources = [
  {
    title: "서울시 5대 범죄 발생현황 통계",
    category: "안전",
    image: "safety.png",
    description: "서울시 자치구별로 살인·강도·강간·절도·폭력의 발생 건수와 검거 건수를 연도별로 비교할 수 있습니다.",
    tags: ["5대 범죄", "발생·검거", "연도별"],
    href: "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do?utm_source=chatgpt.com",
  },
  {
    title: "서울시 자치구별 CCTV 설치현황",
    category: "일반행정",
    image: "administration.png",
    description: "서울시 각 자치구에 범죄 예방과 수사를 위해 설치한 방범용 CCTV 대수를 확인할 수 있습니다.",
    tags: ["방범용 CCTV", "자치구별", "설치 대수"],
    href: "https://data.seoul.go.kr/dataList/OA-21097/F/1/datasetView.do?utm_source=chatgpt.com",
  },
  {
    title: "서울시 주민등록 세대 및 인구 통계",
    category: "인구/가구",
    image: "population.png",
    description: "자치구별 세대 수와 성별 인구를 연도별로 확인하고, 인구 대비 CCTV 설치 대수를 계산해 보세요.",
    tags: ["세대 수", "성별 인구", "자치구별"],
    href: "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/109.do?utm_source=chatgpt.com",
  },
];

const fileGuide = [
  ["범죄", "2021년", "crime.csv"],
  ["CCTV", "2021년 누적", "cctv.xlsx"],
  ["인구", "2021년", "population.csv"],
];

export function CollectionCards() {
  return (
    <div className="grid justify-items-center gap-6 md:grid-cols-2 lg:grid-cols-3">
      {sources.map(({ image, href, ...card }) => (
        <ProjectCard
          key={href}
          {...card}
          source="서울 데이터 허브"
          visual={
            <div className="grid aspect-video place-items-center bg-neutral-50 transition-colors group-hover:bg-[#eaeaea]">
              <Image src={`/images/seoul-data/${image}`} width={120} height={120} alt=""
                className="size-28 object-contain mix-blend-multiply" />
            </div>
          }
        >
          <a className={cardActionClass} href={href} target="_blank" rel="noopener noreferrer"
            aria-label={`${card.title} 원문 보기 (새 탭)`}>
            <CardActionLabel>데이터 원문 보기</CardActionLabel>
          </a>
        </ProjectCard>
      ))}
      <aside aria-labelledby="collection-notice" className="col-span-full w-full min-w-0 rounded-2xl border bg-card p-3 sm:p-5">
        <h3 id="collection-notice" className="flex items-center gap-2 text-lg font-bold">
          <Bell aria-hidden className="size-5" /> 알림
        </h3>
        <p className="mt-3 font-semibold break-keep">2021년 자료로 2027년의 가상 배분안을 설계합니다.</p>
        <p className="mt-1 text-sm leading-6 break-keep text-muted-foreground">
          세 자료의 공통 기준은 2021년입니다. 당시의 수요가 유지된다고 가정하고 서울 25개 구에 신규 CCTV 1,000대를 배분해 보세요.
        </p>
        <Table aria-label="데이터별 적용 기준과 추천 파일명" className="mt-3 text-xs sm:text-sm max-sm:[&_th]:px-1 max-sm:[&_td]:px-1">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">데이터</TableHead>
              <TableHead scope="col">적용 기준</TableHead>
              <TableHead scope="col">추천 파일명</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fileGuide.map(([name, period, filename]) => (
              <TableRow key={filename}>
                <TableCell>{name}</TableCell>
                <TableCell className="whitespace-normal break-keep">{period}</TableCell>
                <TableCell><code className="rounded bg-secondary px-1 py-0.5">{filename}</code></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </aside>
    </div>
  );
}
