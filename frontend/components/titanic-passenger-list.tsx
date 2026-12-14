import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface TitanicPassengerListProps {
  title: string;
  hasSurvived: boolean;
}

export function TitanicPassengerList({ title, hasSurvived }: TitanicPassengerListProps) {
  return (
    <main className="mr-4 ml-20 max-w-[70rem] pt-4 pb-6 md:mx-auto md:w-[70%]">
      <Button asChild variant="ghost">
        <Link href="/titanic"><ArrowLeft aria-hidden="true" /> 타이타닉으로 돌아가기</Link>
      </Button>
      <section
        aria-labelledby="titanic-passenger-list-title"
        className="mt-2 rounded-3xl border border-border bg-card p-4 text-foreground sm:p-5"
      >
        <header className="border-b border-border pb-4">
          <h1 id="titanic-passenger-list-title" className="text-xl font-bold sm:text-2xl">{title}</h1>
        </header>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>승객 번호</TableHead>
              {hasSurvived && <TableHead>생존 여부</TableHead>}
              <TableHead>객실 등급</TableHead>
              <TableHead>이름</TableHead>
              <TableHead>성별</TableHead>
              <TableHead>나이</TableHead>
              <TableHead>형제자매·배우자 수</TableHead>
              <TableHead>부모·자녀 수</TableHead>
              <TableHead>티켓 번호</TableHead>
              <TableHead>요금</TableHead>
              <TableHead>객실 번호</TableHead>
              <TableHead>탑승 항구</TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      </section>
    </main>
  );
}
