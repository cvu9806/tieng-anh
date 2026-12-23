import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { WRITING } from "@/content/practice";
import type { WritingFeedback } from "@/lib/writingHeuristic";

export const dynamic = "force-dynamic";

type Row = { id: number; prompt_id: string; text: string; band_low: number | null; band_high: number | null; feedback: string | null; day: string };
type Saved = Partial<WritingFeedback> & { via?: string; task?: string };

function parse(s: string | null): Saved {
  try { return s ? JSON.parse(s) as Saved : {}; } catch { return {}; }
}

export default async function WritingHistory() {
  const u = await requireUser();
  const rows = all<Row>(
    `SELECT id, prompt_id, text, band_low, band_high, feedback, date(created_at, '+7 hours') AS day
     FROM writings WHERE user_id = ? ORDER BY id DESC LIMIT 50`, u.id);
  return (
    <Shell>
      <div className="topbar"><Link href="/practice/writing" className="back">← Luyện Viết</Link></div>
      <h1>Bài Viết đã nộp</h1>
      {rows.length === 0 && <div className="card center"><p style={{ marginBottom: 0 }}>Chưa có bài nào. <Link href="/practice/writing">Viết bài đầu tiên →</Link></p></div>}
      {rows.map((r, i) => {
        const fb = parse(r.feedback);
        const p = WRITING.find((w) => w.id === r.prompt_id);
        const by = fb.via === "claude" ? "Claude chấm trong app Claude" : fb.source === "ai" ? "Chấm bằng AI" : "Chấm sơ bộ";
        return (
          <details key={r.id} className="card" open={i === 0}>
            <summary style={{ cursor: "pointer" }}>
              <b>{p?.title ?? (fb.task ? "Đề tự chọn" : "Bài Viết")}</b>
              <span className="small muted"> · {r.day.split("-").reverse().join("/")} · band {r.band_low?.toFixed(1) ?? "–"} – {r.band_high?.toFixed(1) ?? "–"} · {by}</span>
            </summary>
            {(p?.task ?? fb.task) && <p className="small muted" style={{ marginTop: 10 }}>{p?.task ?? fb.task}</p>}
            <p className="small" style={{ whiteSpace: "pre-wrap" }}>{r.text}</p>
            {fb.criteria?.map((c) => (
              <div key={c.name} className="example small row">
                <span>{c.ok ? "✅" : "⚠️"}</span><span className="grow"><b>{c.name}:</b> {c.note}</span>
              </div>
            ))}
            {!!fb.suggestions?.length && (
              <>
                <h3 style={{ marginTop: 12 }}>Gợi ý sửa</h3>
                <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{fb.suggestions.map((s) => <li key={s} style={{ marginBottom: 6 }}>{s}</li>)}</ul>
              </>
            )}
          </details>
        );
      })}
    </Shell>
  );
}
