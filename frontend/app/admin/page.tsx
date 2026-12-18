import { UserRound } from "lucide-react";
import Link from "next/link";
import { AdminGuard } from "@/components/admin-guard";
import { DetailBreadcrumb } from "@/components/detail-breadcrumb";

interface AgentCard {
  name: string;
  room: string;
  section?: string;
  href?: string;
}

function AgentCardBody({ agent }: { agent: AgentCard }) {
  return (
    <article className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-[#5a4a30] bg-gradient-to-b from-[#3a3128] to-[#16130f]">
      <UserRound aria-hidden="true" className="absolute inset-x-0 top-[22%] mx-auto size-14 text-white/20" />
      <div className="absolute inset-x-0 bottom-0 border-t border-[#5a4a30] bg-black/70 px-3 py-2.5">
        <h2 className="truncate text-sm font-bold text-[#e9b949]">{agent.name}</h2>
        <p className="truncate text-xs text-white/80">{agent.room}</p>
      </div>
    </article>
  );
}

// 캐릭터 이미지는 나중에 추가한다. 지금은 이름과 담당 공간만 카드로 둔다.
const AGENT_ROWS: AgentCard[][] = [
  [
    { name: "프로듀서", room: "공지사항", section: "공지사항" },
    { name: "바리스타", room: "자유 게시판", section: "게시판" },
    { name: "취미 사진작가", room: "출사 게시판" },
    { name: "정보 강사", room: "정보 게시판" },
    { name: "거래 중개자", room: "중고거래 게시판" },
    { name: "심사위원", room: "포트 배틀", section: "컨텐츠" },
    { name: "아나운서", room: "포트컵" },
  ],
  [
    { name: "게이머", room: "미니게임" },
    { name: "필름 사진작가", room: "암실" },
    { name: "도슨트", room: "사진 갤러리", section: "샵" },
    { name: "메일관리자", room: "메일 관리", href: "/admin/mail" },
    { name: "디자이너", room: "작업실" },
    { name: "헤드헌터", room: "포트 프로필", section: "프로필" },
    { name: "우체통", room: "우편함", section: "우편함" },
  ],
];

export default function AdminPage() {
  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[70rem] pb-6">
      <AdminGuard />
      <DetailBreadcrumb title="관리자 모드" />
      <section
        aria-labelledby="agent-office-title"
        className="rounded-2xl border border-[#3a3024] bg-[#15120f] p-4 text-white sm:p-5"
      >
        <h1 id="agent-office-title" className="text-lg font-bold text-[#e9b949]">
          캐릭터
        </h1>
        <p className="sr-only">멀티 에이전트 사무실의 캐릭터 목록입니다.</p>
        <div className="mt-3 space-y-4">
          {AGENT_ROWS.map((row, index) => (
            <ul key={index} className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {row.map((agent) => (
                <li key={agent.name}>
                  <p className="mb-1.5 h-5 text-sm text-white/60">{agent.section}</p>
                  {agent.href ? (
                    <Link
                      href={agent.href}
                      className="block rounded-2xl transition hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9b949]"
                    >
                      <AgentCardBody agent={agent} />
                    </Link>
                  ) : (
                    <AgentCardBody agent={agent} />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>
    </main>
  );
}
