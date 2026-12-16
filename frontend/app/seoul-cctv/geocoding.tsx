import { ArrowDown } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const pipeline = [
  ["Extract", "범죄·CCTV·인구 자료 수집"],
  ["Preprocessing", "원본 데이터 전처리"],
  ["Geocoding", "Google Maps API로 경찰서 위치 조회"],
  ["Aggregation", "경찰서별 데이터를 자치구별로 집계"],
  ["Integration", "자치구명으로 세 자료 병합"],
  ["Analysis", "통계 및 상관관계 분석"],
  ["Optimization", "2027년 CCTV 최적 배분"],
  ["Visualization", "Folium 지도와 분석 결과 출력"],
];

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

export function Geocoding() {
  return (
    <div className="space-y-7 text-sm leading-6 break-keep">
      <p>
        PinkWink 실습처럼 경찰서별 범죄 자료에 경찰서 이름만 있다면 먼저 주소를 찾고 자치구를 확인합니다.
        주소를 위도와 경도로 바꾸는 과정을 <strong>지오코딩(Geocoding)</strong>이라고 합니다.
        이미 자치구별로 집계된 자료는 위치 조회 없이 바로 병합할 수 있습니다.
      </p>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">1. Google Maps API의 역할</h3>
        <p>
          이름만 알 때는 <a className="underline underline-offset-4" href="https://developers.google.com/maps/documentation/places/web-service/text-search">Places API의 Text Search</a>로 주소와 좌표를 찾습니다.
          주소가 있고 좌표가 필요할 때는 <a className="underline underline-offset-4" href="https://developers.google.com/maps/documentation/geocoding/requests-geocoding">Geocoding API</a>를 사용합니다.
          검색 결과에 좌표가 있으면 다시 변환할 필요가 없습니다.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border">
            <Table aria-label="경찰서 위치 조회 예시">
              <TableHeader className="bg-secondary">
                <TableRow><TableHead>데이터</TableHead><TableHead>예시</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {[
                  ["경찰서 명칭", "서울종로경찰서"], ["주소", "API 조회 결과"],
                  ["위도", "API 조회 결과"], ["경도", "API 조회 결과"], ["자치구", "종로구"],
                ].map(([field, value]) => (
                  <TableRow key={field}><TableCell>{field}</TableCell><TableCell>{value}</TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="overflow-hidden rounded-2xl border">
            <Table aria-label="기술별 역할" className="h-full table-fixed">
              <TableHeader className="bg-secondary">
                <TableRow><TableHead className="w-2/5">기술</TableHead><TableHead>역할</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {[
                  ["Google Places API", "경찰서 이름으로 주소와 위치 검색"],
                  ["Google Geocoding API", "주소를 위도·경도로 변환"],
                  ["Pandas", "경찰서별 자료를 자치구별로 집계"],
                  ["Folium", "분석 결과를 지도에 시각화"],
                ].map(([tool, role]) => (
                  <TableRow key={tool}>
                    <TableCell className="whitespace-normal [overflow-wrap:anywhere]">{tool}</TableCell>
                    <TableCell className="whitespace-normal">{role}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">2. 경찰서별 자료의 분석 흐름</h3>
        <ol className="rounded-2xl border bg-muted p-3 sm:p-5">
          {pipeline.map(([name, task], index) => (
            <li key={name}>
              {index > 0 && <ArrowDown aria-hidden className="mx-auto my-1 size-4 text-muted-foreground" />}
              <div className={`grid gap-1 rounded-2xl px-4 py-2 sm:grid-cols-[35%_1fr] ${name === "Geocoding" || name === "Aggregation" ? "bg-primary/10 text-primary" : "bg-card"}`}>
                <strong>{name}</strong><span>{task}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">3. 04 프로젝트 아키텍처에 추가할 부분</h3>
        <p>기존 서비스는 유지하고 외부 지도 API를 연결하는 Adapter와 처리 단계별 서비스를 추가합니다.</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <pre className="overflow-x-auto rounded-2xl bg-neutral-800 p-4 text-xs leading-6 text-neutral-100 sm:text-sm"><code>{additions}</code></pre>
          <div className="space-y-3 rounded-2xl border p-4">
            <h4 className="font-semibold">Adapter로 지도 제공자 분리하기</h4>
            <p>GeocodingService는 공통 인터페이스인 GeocodingAdapter에 위치 조회를 요청합니다. GoogleMapsAdapter가 Google의 응답을 주소·위도·경도 형식으로 정리해 돌려줍니다.</p>
            <p>카카오맵이나 네이버 지도로 바꿀 때는 같은 인터페이스에 맞춰 어댑터를 교체하면 됩니다. 자치구별 집계와 배분 로직은 그대로 유지할 수 있습니다.</p>
            <p>이번 실습에서는 Strategy, Builder, Chain of Responsibility, Facade에 <strong>Adapter</strong>를 더해 다섯 가지 패턴을 다룹니다.</p>
          </div>
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border bg-muted p-4">
        <h3 className="text-lg font-semibold">4. 실습 전 확인할 사항</h3>
        <p><strong>집계 기준</strong> · <a className="underline underline-offset-4" href="https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do">서울시 5대 범죄 통계</a>는 경찰관서 주소지 기준으로 자치구를 분류합니다. 경찰서 좌표를 실제 사건 발생 위치로 해석하지 마세요. 02 자료에는 시군구가 있어 경찰서 위치 조회는 별도 연동 실습으로 진행합니다.</p>
        <p><strong>학생 결제 금지</strong> · 이 화면은 API를 호출하지 않습니다. 학생은 결제 수단을 등록하지 않고 예시로 학습합니다.</p>
        <p>실제 연동에는 결제 설정이 필요합니다. Google 표준 종량제의 월 무료 한도는 Geocoding 10,000건, Text Search Pro 5,000건입니다. 요청 필드에 따라 요금 등급이 달라지고 한도 초과 시 비용이 발생하므로 강사는 실습 전에 <a className="underline underline-offset-4" href="https://developers.google.com/maps/billing-and-pricing/pricing">공식 요금표</a>와 남은 사용량을 확인하세요.</p>
      </section>
    </div>
  );
}
