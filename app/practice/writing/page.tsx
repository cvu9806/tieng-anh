import Link from "next/link";
import Shell from "@/components/Shell";
import Writing from "@/components/Writing";
import { requireUser } from "@/lib/auth";
import { WRITING } from "@/content/practice";
import { unlockAll } from "@/lib/admin";

export default async function WritingPage() {
  const u = await requireUser();
  const st = u.stage ?? 0;
  // Đề đúng chặng hiện tại lên đầu, rồi đề chặng thấp hơn; luôn có đề IELTS mẫu (chặng 4) để thử.
  const free = unlockAll(u);
  const prompts = WRITING.filter((w) => free || w.stage <= Math.max(2, st) || w.stage === 4)
    .sort((a, b) => (a.stage > st ? 1 : 0) - (b.stage > st ? 1 : 0) || b.stage - a.stage);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><Link href="/practice/writing/history" className="small">Bài đã nộp</Link></div>
      <h1>Luyện Viết</h1>
      <p className="muted small">Chọn đề, viết, rồi nộp để nhận band ước tính và gợi ý sửa.</p>
      <Writing prompts={prompts} aiOn={!!process.env.ANTHROPIC_API_KEY} />
    </Shell>
  );
}
