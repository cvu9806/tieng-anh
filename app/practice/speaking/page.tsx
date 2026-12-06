import Link from "next/link";
import Shell from "@/components/Shell";
import Speaking from "@/components/Speaking";
import { requireUser } from "@/lib/auth";
import { SPEAKING } from "@/content/practice";

export default async function SpeakingPage() {
  const u = await requireUser();
  const st = Math.min(u.stage ?? 0, 2);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><span className="small muted">Câu mẫu chặng {st}</span></div>
      <h1>Luyện Nói</h1>
      <p className="muted small">Nghe mẫu, bấm micro rồi đọc to. Máy so từng từ bạn nói với câu mẫu. Chạy tốt nhất trên Chrome hoặc Safari.</p>
      <Speaking sentences={SPEAKING[st]} />
    </Shell>
  );
}
