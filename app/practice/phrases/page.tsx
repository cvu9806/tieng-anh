import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { PHRASEBOOKS } from "@/content/phrases";
import { topicProgress } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function Phrasebooks() {
  const u = await requireUser();
  const prog = topicProgress(u.id);
  const mine = u.stage ?? 0;
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><Link href="/review" className="small">Ôn thẻ</Link></div>
      <h1>Mẫu câu công sở</h1>
      <p className="muted small">Câu nói dùng được ngay ở chỗ làm: họp, email, gọi điện, khách hàng, phỏng vấn, đàm phán. Mỗi tình huống 8 câu, có ví dụ và audio để nghe nhại theo.</p>
      {PHRASEBOOKS.map((t) => {
        const p = prog[t.id];
        const later = t.stage > mine + 1;
        return (
          <Link key={t.id} href={`/practice/phrases/${t.id}`} className="card row" style={{ color: "inherit", display: "flex" }}>
            <span style={{ fontSize: 28 }}>{t.icon}</span>
            <span className="grow"><b>{t.titleVi}</b> <span className="muted small">· {t.title}</span><br />
              <span className="small muted">{p ? `${p.added}/${t.words.length} câu trong thẻ ôn · ${p.mature} đã nhớ lâu` : `${t.words.length} câu`}{later ? ` · hợp từ chặng ${t.stage}` : ""}</span></span>
            <span className="muted">›</span>
          </Link>
        );
      })}
    </Shell>
  );
}
