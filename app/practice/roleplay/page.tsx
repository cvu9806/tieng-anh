import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { ROLEPLAYS } from "@/content/roleplays";
import { readingBest } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function RoleplayList() {
  const u = await requireUser();
  const best = readingBest(u.id);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link></div>
      <h1>Hội thoại nhập vai</h1>
      <p className="muted small">Tình huống công sở thật: nghe đối phương nói, chọn câu bạn sẽ đáp, nhận góp ý ngay. Mỗi hội thoại khoảng 4 phút.</p>
      {ROLEPLAYS.map((r) => {
        const b = best[r.id];
        return (
          <Link key={r.id} href={`/practice/roleplay/${r.id}`} className="card row" style={{ color: "inherit", display: "flex" }}>
            <span style={{ fontSize: 28 }}>{r.icon}</span>
            <span className="grow"><b>{r.titleVi}</b> <span className="muted small">· {r.title}</span><br />
              <span className="small muted">Với {r.partner} · {r.steps.length} lượt{b ? ` · tốt nhất ${b.best}/${b.total} điểm` : ` · hợp từ chặng ${r.stage}`}</span></span>
            <span className="muted">›</span>
          </Link>
        );
      })}
    </Shell>
  );
}
