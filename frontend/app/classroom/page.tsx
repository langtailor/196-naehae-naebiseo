import { requireSession } from "@/lib/require-session";
import { Classroom } from "./classroom";

export default async function ClassroomPage() {
  return <Classroom admin={(await requireSession()) === "admin"} />;
}
