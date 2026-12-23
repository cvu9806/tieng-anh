import Link from "next/link";
import Shell from "@/components/Shell";
import SpeakingTabs from "@/components/SpeakingTabs";
import { requireUser } from "@/lib/auth";
import { aiStatus } from "@/lib/aiUsage";
import { SPEAKING, SPEAKING_QUESTIONS } from "@/content/practice";

export default async function SpeakingPage() {
  const u = await requireUser();
  const st = u.stage ?? 0;
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><Link href="/practice/recordings" className="small">🎧 Bản ghi của tôi</Link></div>
      <h1>Luyện Nói</h1>
      <p className="muted small">Đọc theo câu mẫu để luyện rõ từng từ, hoặc trả lời câu hỏi IELTS để được nhận xét. Chạy tốt nhất trên Chrome hoặc Safari.</p>
      <SpeakingTabs sentences={SPEAKING[st] ?? SPEAKING[0]} questions={SPEAKING_QUESTIONS} ai={aiStatus(u, "speak")} defaultTab={st >= 3 ? "answer" : "read"} defaultPart={st >= 6 ? 3 : st >= 5 ? 2 : 1} />
    </Shell>
  );
}
