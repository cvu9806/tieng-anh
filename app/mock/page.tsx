import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { MOCK_TESTS } from "@/content/mock";

export const dynamic = "force-dynamic";

type Attempt = { id: number; mock_id: string; listening: number | null; reading: number | null; writing: number | null; speaking: number | null; overall: number | null; finished_at: string };

export default async function MockList() {
  const u = await requireUser({ onboarded: true });
  const st = u.stage ?? 0;
  const done = all<Attempt>("SELECT * FROM mock_attempts WHERE user_id = ? AND finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT 20", u.id);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link></div>
      <h1>Thi thử IELTS</h1>
      <p className="muted small">Đề rút gọn khoảng 60 phút, đủ 4 kỹ năng. Làm một lần mỗi 2–4 tuần để biết mình đang ở band nào và nên luyện kỹ năng gì.</p>
      {st < 4 && <div className="card orange small">Đề thi thử hợp nhất từ Chặng 4. Bạn vẫn có thể làm thử để biết khoảng cách tới IELTS.</div>}
      {MOCK_TESTS.map((m) => {
        const mine = done.filter((d) => d.mock_id === m.id);
        return (
          <Link key={m.id} href={`/mock/${m.id}`} className="card row" style={{ color: "inherit", display: "flex" }}>
            <span style={{ fontSize: 30 }}>📝</span>
            <span className="grow"><b>{m.title}</b><br />
              <span className="small muted">Nghe · Đọc · Viết · Nói{mine.length ? ` · đã làm ${mine.length} lần, gần nhất ${mine[0].overall?.toFixed(1) ?? "–"}` : ` · hợp từ Chặng ${m.minStage}`}</span>
            </span>
            <span className="muted">›</span>
          </Link>
        );
      })}
      {done.length > 0 && (
        <div className="card">
          <h3>Lịch sử thi thử</h3>
          <table className="small" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr className="muted"><th align="left">Ngày</th><th>Nghe</th><th>Đọc</th><th>Viết</th><th>Nói</th><th>Tổng</th></tr></thead>
            <tbody>
              {done.map((d) => (
                <tr key={d.id}>
                  <td>{d.finished_at.slice(8, 10)}/{d.finished_at.slice(5, 7)}</td>
                  {[d.listening, d.reading, d.writing, d.speaking].map((x, i) => <td key={i} align="center">{x?.toFixed(1) ?? "–"}</td>)}
                  <td align="center"><b>{d.overall?.toFixed(1) ?? "–"}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  );
}
