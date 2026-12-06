import Link from "next/link";
import Shell from "@/components/Shell";
import Dictation from "@/components/Dictation";
import { requireUser } from "@/lib/auth";
import { LESSONS } from "@/content/lessons";
import { SPEAKING } from "@/content/practice";
import { dictationItems } from "@/lib/dictation";

export const dynamic = "force-dynamic";

export default async function ListeningPage() {
  const u = await requireUser();
  const st = u.stage ?? 0;
  // Xáo theo ngày để mỗi hôm một bộ câu khác, nhưng tải lại trang trong ngày vẫn giữ nguyên.
  const all = dictationItems(LESSONS, st, SPEAKING[st] ?? [], 0);
  const seed = Number(new Date().toISOString().slice(0, 10).replace(/-/g, ""));
  const items = all.map((x, k) => ({ x, r: ((k + 1) * 2654435761 + seed) % 1000 })).sort((a, b) => a.r - b.r).map((y) => y.x).slice(0, 10);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><span className="small muted">Câu chặng {st}</span></div>
      <h1>Nghe chép chính tả</h1>
      <p className="muted small">Cách luyện nghe hiệu quả nhất cho người mới: nghe từng câu, gõ lại, xem mình sót từ nào. Mỗi ngày 10 câu, khoảng 7 phút.</p>
      <Dictation items={items} />
    </Shell>
  );
}
