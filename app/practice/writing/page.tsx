import Link from "next/link";
import Shell from "@/components/Shell";
import Writing from "@/components/Writing";
import { requireUser } from "@/lib/auth";
import { WRITING } from "@/content/practice";

export default async function WritingPage() {
  const u = await requireUser();
  const prompts = WRITING.filter((w) => w.stage <= Math.max(2, u.stage ?? 0) || w.stage === 4);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link></div>
      <h1>Luyện Viết</h1>
      <p className="muted small">Chọn đề, viết, rồi nộp để nhận band ước tính và gợi ý sửa.</p>
      <Writing prompts={prompts} aiOn={!!process.env.ANTHROPIC_API_KEY} />
    </Shell>
  );
}
