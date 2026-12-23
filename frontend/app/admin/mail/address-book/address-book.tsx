"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// 백엔드 GET /admin/users 응답(UserDto)과 같은 구조
export interface AddressBookUser {
  id: number;
  name: string | null;
  email: string | null;
  team: string | null;
  role: string | null;
  created_at: string;
  last_login_at: string | null;
}

type LoadState =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "loaded"; users: AddressBookUser[] };

const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });

function formatDate(value: string | null) {
  return value ? dateFormat.format(new Date(value)) : "-";
}

export function AddressBook() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    api<AddressBookUser[]>("/admin/users")
      .then((users) => {
        if (active) setState({ status: "loaded", users });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: "failed", message: error instanceof Error ? error.message : "회원 목록을 불러오지 못했습니다." });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <header className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
        <h1 id="admin-address-book-title" className="text-xl font-bold sm:text-2xl">주소록</h1>
      </header>
      {state.status === "loading" && <p className="mt-4 text-sm text-muted-foreground">회원 목록을 불러오는 중…</p>}
      {state.status === "failed" && (
        <p role="alert" className="mt-4 text-sm text-destructive">{state.message}</p>
      )}
      {state.status === "loaded" && <UserTable users={state.users} />}
    </>
  );
}

function UserTable({ users }: { users: AddressBookUser[] }) {
  return (
    <div className="pt-4">
      <p className="text-sm text-muted-foreground">전체 {users.length.toLocaleString()}명</p>
      {users.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          등록된 회원이 없습니다.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">users 테이블에 등록된 회원 목록</caption>
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">이름</th>
                <th scope="col" className="px-4 py-2.5 font-medium">이메일</th>
                <th scope="col" className="px-4 py-2.5 font-medium">팀</th>
                <th scope="col" className="px-4 py-2.5 font-medium">역할</th>
                <th scope="col" className="px-4 py-2.5 font-medium">가입일</th>
                <th scope="col" className="px-4 py-2.5 font-medium">최근 로그인</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-4 py-2.5 font-medium">{user.name ?? "-"}</td>
                  <td className="px-4 py-2.5">
                    {user.email ? (
                      <a href={`mailto:${user.email}`} className="hover:underline">{user.email}</a>
                    ) : "-"}
                  </td>
                  <td className="px-4 py-2.5">{user.team ?? "-"}</td>
                  <td className="px-4 py-2.5">{user.role ?? "-"}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">{formatDate(user.created_at)}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground">{formatDate(user.last_login_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
