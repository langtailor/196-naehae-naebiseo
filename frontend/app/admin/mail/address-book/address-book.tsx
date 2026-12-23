"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type InvitationStatus = "not_invited" | "invited" | "password_set";

// 백엔드 GET /admin/users 응답(UserDto)과 같은 구조
export interface AddressBookUser {
  id: number;
  name: string | null;
  email: string | null;
  team: string | null;
  role: string | null;
  created_at: string;
  last_login_at: string | null;
  invitation_status: InvitationStatus | null;
}

// 백엔드 POST /admin/users/invitations 요청·응답(InvitationRequest, InvitationResult)
type InvitationRequest = { user_ids: number[] } | { all_uninvited: true };
type InvitationResult = { sent: number; skipped: number; failed: number; error: string | null };

type LoadState =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "loaded"; users: AddressBookUser[] };

const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });

const statusLabels: Record<InvitationStatus, string> = {
  not_invited: "미초대",
  invited: "초대됨 · 비밀번호 미설정",
  password_set: "설정 완료",
};

function formatDate(value: string | null) {
  return value ? dateFormat.format(new Date(value)) : "-";
}

export function AddressBook() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [version, setVersion] = useState(0);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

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
  }, [version]);

  async function invite(request: InvitationRequest, question: string) {
    // 실제 수강생에게 메일이 발송되므로 매번 확인한다.
    if (!window.confirm(question)) return;
    setSending(true);
    setMessage("");
    try {
      const result = await api<InvitationResult>("/admin/users/invitations", request);
      setMessage(
        `발송 ${result.sent}명 · 제외 ${result.skipped}명 · 실패 ${result.failed}명` +
          (result.error ? ` (실패 사유: ${result.error})` : ""),
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "초대 메일을 보내지 못했습니다.");
    } finally {
      setSending(false);
      setVersion((v) => v + 1);
    }
  }

  const uninvited = state.status === "loaded"
    ? state.users.filter((user) => user.invitation_status === "not_invited").length
    : 0;

  return (
    <>
      <header className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
        <h1 id="admin-address-book-title" className="text-xl font-bold sm:text-2xl">주소록</h1>
        {state.status === "loaded" && (
          <Button
            className="ml-auto"
            size="sm"
            disabled={sending || uninvited === 0}
            onClick={() => void invite({ all_uninvited: true }, `미초대 수강생 ${uninvited}명에게 초대 메일을 실제로 발송할까요?`)}
          >
            미초대 학생 일괄 초대 ({uninvited})
          </Button>
        )}
      </header>
      {message && <p role="status" className="mt-4 text-sm text-primary">{message}</p>}
      {state.status === "loading" && <p className="mt-4 text-sm text-muted-foreground">회원 목록을 불러오는 중…</p>}
      {state.status === "failed" && (
        <p role="alert" className="mt-4 text-sm text-destructive">{state.message}</p>
      )}
      {state.status === "loaded" && (
        <UserTable
          users={state.users}
          sending={sending}
          onInvite={(user) => void invite(
            { user_ids: [user.id] },
            `${user.name ?? user.email}님에게 ${user.invitation_status === "not_invited" ? "초대" : "초대 재발송"} 메일을 실제로 발송할까요?`,
          )}
        />
      )}
    </>
  );
}

type UserTableProps = {
  users: AddressBookUser[];
  sending: boolean;
  onInvite: (user: AddressBookUser) => void;
};

function UserTable({ users, sending, onInvite }: UserTableProps) {
  return (
    <div className="pt-4">
      <p className="text-sm text-muted-foreground">전체 {users.length.toLocaleString()}명</p>
      {users.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          등록된 회원이 없습니다.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <caption className="sr-only">users 테이블에 등록된 회원 목록과 수강생 계정 상태</caption>
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">이름</th>
                <th scope="col" className="px-4 py-2.5 font-medium">이메일</th>
                <th scope="col" className="px-4 py-2.5 font-medium">팀</th>
                <th scope="col" className="px-4 py-2.5 font-medium">역할</th>
                <th scope="col" className="px-4 py-2.5 font-medium">가입일</th>
                <th scope="col" className="px-4 py-2.5 font-medium">최근 로그인</th>
                <th scope="col" className="px-4 py-2.5 font-medium">계정 상태</th>
                <th scope="col" className="px-4 py-2.5 font-medium"><span className="sr-only">초대</span></th>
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
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {user.invitation_status ? statusLabels[user.invitation_status] : "-"}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {user.invitation_status && user.invitation_status !== "password_set" && (
                      <Button size="sm" variant="outline" disabled={sending} onClick={() => onInvite(user)}>
                        {user.invitation_status === "not_invited" ? "초대" : "재발송"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
