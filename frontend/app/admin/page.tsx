import { redirect } from "next/navigation";

// 이전 로그인 콜백과 관리실 링크도 메인 라운지로 연결한다.
export default function AdminPage() {
  redirect("/");
}
