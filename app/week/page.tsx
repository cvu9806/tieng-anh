import Link from "next/link";
import Shell from "@/components/Shell";
import WeeklyOutput from "@/components/WeeklyOutput";
import CopyForClaude from "@/components/CopyForClaude";
import { aiStatus } from "@/lib/aiUsage";
import { requireUser } from "@/lib/auth";
import { dayOf, mondayOf, addDays } from "@/lib/dates";
import { briefFor, outputStreak, thisWeekOutput, watchOut, weekPhrases, weeklyRows, type WeeklyRow } from "@/lib/weeklyOutput";
import { daysLeftInWeek, progressNote } from "@/lib/weekly";

export const dynamic = "force-dynamic";

const dm = (d: string) => d.slice(8, 10) + "/" + d.slice(5, 7);
const band = (r: { band_low: number | null; band_high: number | null }) =>
  r.band_low == null ? "–" : `${r.band_low.toFixed(1)}–${(r.band_high ?? r.band_low).toFixed(1)}`;

export default async function Week({ searchParams }: { searchParams: Promise<{ redo?: string }> }) {
  const u = await requireUser();
  const redo = !!(await searchParams).redo;
  const today = dayOf();
  const monday = mondayOf(today);
  const brief = briefFor(u.id, u.stage ?? 0, monday);
  const cur = thisWeekOutput(u.id);
  const rows = weeklyRows(u.id);
  const streak = outputStreak(u.id);
  const left = daysLeftInWeek(today, monday);
  const notes = progressNote(rows.map((r) => ({ kind: r.kind, band: r.band_low == null ? null : (r.band_low + (r.band_high ?? r.band_low)) / 2, words: r.words })));
  const maxBand = 9;

  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link>{streak > 0 && <span className="chip">🗓️ {streak} tuần liên tiếp</span>}</div>
      <h1>Bài nộp tuần</h1>
      <p className="muted small">Mỗi tuần một sản phẩm thật: một bài viết hoặc một bài nói hoàn chỉnh, có chấm band. Đặt các tuần cạnh nhau là thấy mình tiến bộ thế nào.</p>

      <div className="card orange">
        <div className="row between">
          <b className="small">Tuần {dm(monday)} – {dm(addDays(monday, 6))}</b>
          <span className="small">{cur ? "Đã nộp ✓" : left <= 1 ? "Hạn hôm nay!" : `Còn ${left} ngày, hạn Chủ nhật`}</span>
        </div>
      </div>

      {cur && !redo ? (
        <div className="card">
          <p className="tag">Đã nộp · {cur.kind === "write" ? "Viết" : "Nói"} · {cur.words} từ{cur.attempts > 1 ? ` · nộp ${cur.attempts} lần` : ""}</p>
          <h2 style={{ marginBottom: 6 }}>Band {band(cur)}</h2>
          <p className="small muted" style={{ marginBottom: 8 }}>{cur.prompt}</p>
          <OutputBody r={cur} />
          <Link href="/week?redo=1" className="btn ghost block" style={{ marginTop: 10 }}>Sửa và nộp lại</Link>
          <p className="tiny muted" style={{ marginTop: 6, marginBottom: 0 }}>Nộp lại sẽ thay bài tuần này trong hồ sơ. Sửa theo nhận xét là cách tiến bộ nhanh nhất.</p>
        </div>
      ) : (
        <WeeklyOutput write={brief.write} speakQ={brief.speak} speakMinWords={brief.speakMinWords} suggested={cur?.kind ?? brief.suggested}
          phrases={weekPhrases(u.id)} watch={watchOut(u.id)} ai={{ write: aiStatus(u, "write"), speak: aiStatus(u, "speak") }} resubmit={!!cur} />
      )}

      <h2 style={{ marginTop: 24 }}>Hồ sơ tiến bộ</h2>
      {rows.length === 0 ? (
        <p className="small muted">Chưa có bài nào. Bài đầu tiên là mốc để sau này so lại.</p>
      ) : (
        <>
          {notes.map((n) => (
            <div key={n.kind} className={n.lastBand >= n.firstBand ? "ok small" : "card small"}>
              {n.kind === "write" ? "✍️ Viết" : "🎙️ Nói"}: bài đầu band {n.firstBand.toFixed(1)} ({n.firstWords} từ), bài gần nhất band {n.lastBand.toFixed(1)} ({n.lastWords} từ), qua {n.count} tuần có bài.
              {n.lastBand > n.firstBand ? " Tiến bộ rõ rệt 🎉" : n.lastBand < n.firstBand ? " Tuần này thấp hơn, xem nhận xét và nộp lại nhé." : ""}
            </div>
          ))}
          <div className="card">
            <div className="row" style={{ alignItems: "flex-end", gap: 6, height: 110 }}>
              {[...rows].slice(0, 12).reverse().map((r) => {
                const b = r.band_low == null ? 0 : (r.band_low + (r.band_high ?? r.band_low)) / 2;
                return (
                  <div key={r.id} className="grow center" title={`${dm(r.week)}: band ${band(r)}`}>
                    <div className="tiny">{b ? b.toFixed(1) : ""}</div>
                    <div style={{ height: Math.max(4, (b / maxBand) * 80), background: r.kind === "write" ? "#2449D8" : "#E07A2E", borderRadius: 4 }} />
                    <div className="tiny muted">{dm(r.week)}</div>
                  </div>
                );
              })}
            </div>
            <p className="tiny muted" style={{ marginBottom: 0, marginTop: 8 }}>Xanh: Viết · Cam: Nói. Band ước tính, chỉ để so với chính bạn.</p>
          </div>
          {rows.map((r) => (
            <details key={r.id} className="card">
              <summary style={{ cursor: "pointer" }}>
                <b className="small">Tuần {dm(r.week)}</b> <span className="small muted">· {r.kind === "write" ? "✍️ Viết" : "🎙️ Nói"} · {r.words} từ · band {band(r)}</span>
              </summary>
              <p className="small muted" style={{ margin: "8px 0" }}>{r.prompt}</p>
              <OutputBody r={r} />
            </details>
          ))}
        </>
      )}
    </Shell>
  );
}

function OutputBody({ r }: { r: WeeklyRow }) {
  let fb: { suggestions?: string[] } = {};
  let ph: { all: string[]; used: string[] } | null = null;
  try { fb = JSON.parse(r.feedback); } catch {}
  try { ph = r.phrases ? JSON.parse(r.phrases) : null; } catch {}
  return (
    <>
      {r.recording_id && <audio controls src={`/api/recordings/${r.recording_id}`} style={{ width: "100%", marginBottom: 8 }} preload="none" />}
      {r.text.split("\n").filter(Boolean).map((p, i) => <p key={i} className="small" style={{ marginBottom: 6 }}>{p}</p>)}
      {ph && ph.all.length > 0 && <p className="tiny muted" style={{ margin: "6px 0" }}>Cụm từ của tuần dùng được: {ph.used.length}/{ph.all.length}{ph.used.length ? ` (${ph.used.join(", ")})` : ""}</p>}
      {fb.suggestions && fb.suggestions.length > 0 && (
        <ul className="small" style={{ margin: "6px 0 0", paddingLeft: 18 }}>{fb.suggestions.slice(0, 3).map((s) => <li key={s}>{s}</li>)}</ul>
      )}
      <CopyForClaude compact kind={r.kind} task={r.prompt} text={r.text} seconds={r.secs} />
    </>
  );
}
