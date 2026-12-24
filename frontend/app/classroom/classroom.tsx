"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Building2,
  GraduationCap,
  Users,
  Megaphone,
  MessagesSquare,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { api, ApiError } from "@/lib/api";
import { Floor, type Member, colors, labels } from "./floor";
import { AgentChat } from "./agent-chat";

type Room = {
  admin: boolean;
  roster: Member[];
  notice: string;
  me: {
    id: string;
    email: string;
    last_login_at: string | null;
    avatar?: number;
    agent?: string;
    github?: string;
    project?: string;
  };
  meeting: { link: string } | null;
  chats: Record<string, { name: string; text: string; time: number }[]>;
};
type Panel = "회의실" | "마이페이지" | "구성원" | "강의 관리" | "팀 채팅";
const selectStyle = "h-10 rounded-lg border bg-background px-3 text-sm";
const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "다시 시도해 주세요.";

function Target({ members }: { members: Member[] }) {
  return (
    <select aria-label="대상" name="target" className={selectStyle}>
      <option value="all">전체 수강생</option>
      {[1, 2, 3, 4].map((n) => (
        <option key={n} value={"team:" + n}>
          {n}팀 전체
        </option>
      ))}
      {members
        .filter((m) => m.team)
        .map((m) => (
          <option key={m.id} value={"user:" + m.id}>
            {m.team}팀 · {m.name}
          </option>
        ))}
    </select>
  );
}

export function Classroom({ admin }: { admin: boolean }) {
  const [room, setRoom] = useState<Room | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [meetingTab, setMeetingTab] = useState<"invite" | "agents">("invite");
  const [selected, setSelected] = useState("");
  const [team, setTeam] = useState("team:1");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const tab = useRef("");
  const sequence = useRef(0);

  const update = useCallback(async (kind: string, args: object = {}) => {
    const seq = ++sequence.current;
    try {
      const next = await api<Room>("/classroom/room", {
        kind,
        tab: tab.current,
        away: document.hidden,
        ...args,
      });
      if (seq === sequence.current) {
        setRoom(next);
        setError("");
      }
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401)
        window.location.replace("/login");
      if (kind === "heartbeat" || kind === "view") setError(errorText(e));
      else setMessage(errorText(e));
      return false;
    }
  }, []);
  useEffect(() => {
    tab.current = crypto.randomUUID();
    const beat = () => {
      void update("heartbeat");
    };
    const leave = () =>
      navigator.sendBeacon(
        "/api/classroom/room",
        new Blob([JSON.stringify({ kind: "leave", tab: tab.current })], {
          type: "application/json",
        }),
      );
    // 하트비트는 15초마다 접속을 기록하고, 화면은 4초마다 접속 상태만 조회한다.
    beat();
    const timer = setInterval(beat, 15000);
    const viewer = setInterval(() => void update("view"), 4000);
    document.addEventListener("visibilitychange", beat);
    window.addEventListener("pagehide", leave);
    window.addEventListener("pageshow", beat);
    return () => {
      clearInterval(timer);
      clearInterval(viewer);
      document.removeEventListener("visibilitychange", beat);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", beat);
      leave();
    };
  }, [update]);

  const self = room?.roster.find((m) => m.id === room.me.id);
  const current = room?.roster.find((m) => m.id === selected);
  const channel = admin ? team : "team:" + self?.team;
  const online = room?.roster.filter((m) => m.status !== "offline").length;
  const open = (p: Panel | null, tab: "invite" | "agents" = "invite") => {
    setMessage("");
    setMeetingTab(tab);
    setPanel(p);
  };
  const enter = async (target: string) => {
    // 강의실 바닥의 중앙 회의실을 누르면 에이전트 채팅 탭을 먼저 보여 준다.
    if (target === "meeting") {
      open("회의실", "agents");
      return;
    }
    if (await update("move", { target })) open(null);
  };

  return (
    <main className="mx-auto w-[calc(100%-2rem)] max-w-[72rem] py-6">
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <GraduationCap className="size-7 text-primary" />
        <h1 className="text-2xl font-bold">실시간 강의실</h1>
        {room && (
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
            접속 {online} / {room.roster.length}
          </span>
        )}
        {admin && (
          <Button className="ml-auto" asChild variant="outline">
            <Link href="/admin">
              <Building2 />
              관리실 이동
            </Link>
          </Button>
        )}
      </header>
      {error && (
        <p role="alert" className="mb-3 text-destructive">
          {error}
        </p>
      )}
      {!room && !error && <p role="status">강의실을 불러오고 있습니다.</p>}
      {room && self && (
        <>
          {room.notice && (
            <p className="mb-3 flex items-center gap-2 rounded-xl border bg-card p-3 text-sm break-all">
              <Megaphone className="size-4 shrink-0 text-primary" />
              {room.notice}
            </p>
          )}
          {room.meeting && self.place !== "meeting" && (
            <Button className="mb-3" onClick={() => open("회의실")}>
              중앙 회의실 초대 확인
            </Button>
          )}
          <Floor
            members={room.roster}
            self={self.id}
            admin={admin}
            onRoom={enter}
            onPerson={(m) => {
              setSelected(m.id);
              open(!admin && self.id === m.id ? "마이페이지" : "구성원");
            }}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-3 text-xs text-muted-foreground">
              {(Object.keys(colors) as Member["status"][]).map((s) => (
                <span key={s} className="flex items-center gap-1">
                  <i
                    className="size-2 rounded-full"
                    style={{ backgroundColor: colors[s] }}
                  />
                  {labels[s]}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => enter(admin ? "teacher" : "team:" + self.team)}
              >
                내 자리
              </Button>
              <Button variant="outline" onClick={() => open("팀 채팅")}>
                <MessagesSquare />팀 채팅
              </Button>
              <Button variant="outline" onClick={() => open("회의실")}>
                <Users />
                회의실
              </Button>
              {admin ? (
                <Button onClick={() => open("강의 관리")}>
                  <Megaphone />
                  강의 관리
                </Button>
              ) : (
                <Button onClick={() => open("마이페이지")}>
                  <UserRound />
                  마이페이지
                </Button>
              )}
            </div>
          </div>
          {!panel && message && <p role="status">{message}</p>}
          <Dialog
            open={!!panel}
            onOpenChange={(value) => {
              if (!value) open(null);
            }}
          >
            <DialogContent
              className={
                panel === "마이페이지"
                  ? "left-auto right-0 top-0 h-dvh translate-x-0 translate-y-0 max-w-full content-start overflow-y-auto rounded-none"
                  : "max-h-[90dvh] overflow-y-auto"
              }
            >
              <DialogHeader>
                <DialogTitle>{panel}</DialogTitle>
                <DialogDescription>
                  {panel === "회의실"
                    ? meetingTab === "agents"
                      ? "라운지 에이전트들과 나누는 대화는 나에게만 보입니다."
                      : "강사가 초대한 구성원만 참가할 수 있습니다."
                    : panel === "팀 채팅"
                      ? "소속 팀과 강사에게만 표시됩니다."
                      : panel === "강의 관리"
                        ? "공지와 수강생 프로젝트, 계정 상태를 관리합니다."
                        : panel === "마이페이지"
                          ? "내 프로필을 관리합니다."
                          : "공개 프로필"}
                </DialogDescription>
              </DialogHeader>
              {message && (
                <p role="status" className="rounded-lg bg-muted p-2 text-sm">
                  {message}
                </p>
              )}
              {panel === "구성원" && current && (
                <p>
                  {current.name} · {current.team ? current.team + "팀" : "강사"}{" "}
                  · {current.role}
                </p>
              )}
              {panel === "팀 채팅" && (
                <>
                  {admin && (
                    <select
                      aria-label="채팅 팀"
                      className={selectStyle}
                      value={team}
                      onChange={(e) => setTeam(e.target.value)}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={"team:" + n}>
                          {n}팀
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="grid max-h-64 gap-2 overflow-auto rounded-xl bg-muted p-3 text-sm">
                    {!room.chats[channel]?.length && "첫 메시지를 남겨 보세요."}
                    {room.chats[channel]
                      ?.slice()
                      .reverse()
                      .map((m, i) => (
                        <p key={m.time + "-" + i} className="break-all">
                          <strong>{m.name}</strong> {m.text}
                        </p>
                      ))}
                  </div>
                  <form
                    className="flex gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const f = e.currentTarget;
                      if (
                        await update("chat", {
                          target: channel,
                          text: new FormData(f).get("text"),
                        })
                      )
                        f.reset();
                    }}
                  >
                    <Input
                      name="text"
                      placeholder="팀 메시지"
                      maxLength={300}
                      required
                    />
                    <Button>보내기</Button>
                  </form>
                </>
              )}
              {panel === "회의실" && (
                <div role="tablist" aria-label="회의실 메뉴" className="flex gap-2">
                  {(
                    [
                      ["invite", "회의 초대"],
                      ["agents", "에이전트 채팅"],
                    ] as const
                  ).map(([value, label]) => (
                    <Button
                      key={value}
                      role="tab"
                      aria-selected={meetingTab === value}
                      variant={meetingTab === value ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setMessage("");
                        setMeetingTab(value);
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              )}
              {panel === "회의실" && meetingTab === "agents" && <AgentChat />}
              {panel === "회의실" && meetingTab === "invite" && (
                <>
                  {admin && (
                    <form
                      className="grid gap-3"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (
                          await update(
                            "invite",
                            Object.fromEntries(new FormData(e.currentTarget)),
                          )
                        )
                          setMessage("초대했습니다.");
                      }}
                    >
                      <Target members={room.roster} />
                      <Input
                        name="link"
                        type="url"
                        placeholder="https://meet.google.com/xxx-xxxx-xxx (선택)"
                      />
                      <Button>
                        {room.meeting ? "추가 초대" : "회의 소집"}
                      </Button>
                    </form>
                  )}
                  {room.meeting ? (
                    <>
                      <p className="text-sm">
                        참가자 ·{" "}
                        {room.roster
                          .filter((m) => m.place === "meeting")
                          .map((m) => m.name)
                          .join(", ") || "없음"}
                      </p>
                      {room.meeting.link && (
                        <a
                          className="underline"
                          target="_blank"
                          rel="noopener noreferrer"
                          href={room.meeting.link}
                        >
                          Google Meet 열기 ↗
                        </a>
                      )}
                      {self.place !== "meeting" && (
                        <Button
                          onClick={async () => {
                            if (await update("join")) open(null);
                          }}
                        >
                          초대 수락 및 입장
                        </Button>
                      )}
                      {admin && (
                        <Button
                          variant="outline"
                          onClick={async () => {
                            if (await update("end")) open(null);
                          }}
                        >
                          회의 종료
                        </Button>
                      )}
                    </>
                  ) : (
                    !admin && <p>현재 받은 초대가 없습니다.</p>
                  )}
                </>
              )}
              {panel === "강의 관리" && admin && (
                <>
                  <form
                    className="flex gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (
                        await update("notice", {
                          text: new FormData(e.currentTarget).get("text"),
                        })
                      )
                        setMessage("공지를 저장했습니다.");
                    }}
                  >
                    <Input
                      name="text"
                      maxLength={300}
                      defaultValue={room.notice}
                      placeholder="전체 공지 · 비워 두면 삭제"
                    />
                    <Button>공지 저장</Button>
                  </form>
                  <div className="grid max-h-60 gap-2 overflow-auto text-sm">
                    {room.roster
                      .filter((m) => m.team)
                      .map((m) => (
                        <div key={m.id} className="border-b pb-2">
                          <strong>
                            {m.team}팀 · {m.name}
                          </strong>{" "}
                          · {labels[m.status]}
                          <p>
                            {m.project || "프로젝트 미등록"}{" "}
                            {m.github && (
                              <a
                                className="underline"
                                href={m.github}
                                target="_blank"
                                rel="noreferrer"
                              >
                                GitHub ↗
                              </a>
                            )}
                          </p>
                        </div>
                      ))}
                  </div>
                  <Button asChild variant="outline">
                    <Link href="/admin/mail/address-book">
                      수강생 초대 · 계정 상태 관리
                    </Link>
                  </Button>
                </>
              )}
              {panel === "마이페이지" && !admin && (
                <>
                  <p className="text-sm">
                    {self.name} · {room.me.email}
                    <br />
                    {self.team}팀 · {self.role}
                    <br />
                    최근 접속{" "}
                    {room.me.last_login_at &&
                      new Date(room.me.last_login_at).toLocaleString("ko-KR")}
                  </p>
                  <form
                    className="grid gap-2 text-sm"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const data = Object.fromEntries(
                        new FormData(e.currentTarget),
                      );
                      if (
                        await update("profile", {
                          ...data,
                          avatar: Number(data.avatar) || null,
                        })
                      )
                        setMessage("프로필을 저장했습니다.");
                    }}
                  >
                    <label>
                      캐릭터
                      <select
                        name="avatar"
                        defaultValue={room.me.avatar || ""}
                        className={selectStyle + " ml-2"}
                      >
                        <option value="">기본</option>
                        {Array.from({ length: 48 }, (_, i) => (
                          <option key={i} value={i + 1}>
                            스타일 {i + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      프로젝트 현황
                      <Input
                        name="project"
                        defaultValue={room.me.project}
                        maxLength={100}
                      />
                    </label>
                    <label>
                      GitHub 프로젝트
                      <Input
                        type="url"
                        name="github"
                        defaultValue={room.me.github}
                        placeholder="https://github.com/owner/project"
                      />
                    </label>
                    <label>
                      개인 AI 에이전트
                      <Input
                        name="agent"
                        defaultValue={room.me.agent}
                        maxLength={160}
                      />
                    </label>
                    <Button>프로필 저장</Button>
                  </form>
                  <p className="text-xs text-muted-foreground">
                    비밀번호는 로그인 화면의 비밀번호 찾기에서 메일로 변경할 수
                    있습니다.
                  </p>
                </>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
    </main>
  );
}
