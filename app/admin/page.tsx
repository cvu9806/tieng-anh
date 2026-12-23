import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import { currentUser } from "@/lib/auth";
import { funnel, isAdmin, lessonStats, overview, retention, stageDistribution, topMistakes } from "@/lib/admin";
import { usageReport } from "@/lib/aiUsage";
import { exercisesOf, sourceTitle } from "@/lib/learning";
import { correctText } from "@/lib/grade";

export const dynamic = "force-dynamic";

const pct = (x: number | null) => (x === null ? "chưa đủ dữ liệu" : `${Math.round(x * 100)}%`);

export default async function Admin() {
  const u = await currentUser();
  if (!isAdmin(u)) notFound();
  const o = overview();
  const d1 = retention(1), d7 = retention(7), d30 = retention(30, 120);
  const f = funnel();
  const lessons = lessonStats().filter((l) => l.learners > 0).sort((a, b) => a.passed / a.learners - b.passed / b.learners || a.avg - b.avg);
  const mistakes = topMistakes();
  const stages = stageDistribution();
  const ai = usageReport(30);
  const cap = (n: number | null) => (n === null ? "không giới hạn" : n === 0 ? "tắt" : String(n));
  const aiCost = ai.rows.reduce((s, r) => s + (r.cost ?? 0), 0);
  const th = { textAlign: "left" as const, padding: "6px 8px", borderBottom: "1px solid var(--line)", fontSize: 13 };
  const td = { padding: "6px 8px", borderBottom: "1px solid var(--line)", fontSize: 13, verticalAlign: "top" as const };

  return (
    <Shell wide nav={false}>
      <h1>Quản trị</h1>
      <p className="small muted">Chỉ email trong ADMIN_EMAILS mới vào được trang này.</p>
      <div className="grid2">
        <div className="card"><p className="tag">Người dùng</p><p className="stat" style={{ marginBottom: 0 }}>{o.users}</p><p className="small muted" style={{ marginBottom: 0 }}>+{o.new7} trong 7 ngày</p></div>
        <div className="card" style={{ marginTop: 0 }}><p className="tag">Đang học</p><p className="stat" style={{ marginBottom: 0 }}>{o.dau}</p><p className="small muted" style={{ marginBottom: 0 }}>hôm nay · {o.wau} trong 7 ngày · {o.mau} trong 30 ngày</p></div>
      </div>
      <div className="card">
        <h3>Tỉ lệ quay lại</h3>
        <p className="small muted">Trong số người đăng ký đủ lâu, bao nhiêu % quay lại học đúng ngày đó.</p>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={th}>Mốc</th><th style={th}>Nhóm</th><th style={th}>Quay lại</th><th style={th}>Tỉ lệ</th></tr></thead>
          <tbody>
            {[["Ngày 1", d1], ["Ngày 7", d7], ["Ngày 30", d30]].map(([k, r]) => {
              const x = r as ReturnType<typeof retention>;
              return <tr key={k as string}><td style={td}>{k as string}</td><td style={td}>{x.cohort}</td><td style={td}>{x.back}</td><td style={td}><b>{pct(x.rate)}</b></td></tr>;
            })}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Phễu</h3>
        {f.map((s, i) => (
          <div key={s.step} style={{ marginTop: 8 }}>
            <div className="row between small"><span>{s.step}</span><span>{s.n}{i > 0 && f[0].n ? ` · ${Math.round((s.n / f[0].n) * 100)}%` : ""}</span></div>
            <div className="progress"><span style={{ width: `${f[0].n ? (s.n / f[0].n) * 100 : 0}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Người học theo chặng</h3>
        <div className="chips">{stages.map((s) => <span key={s.stage} className="chip">Chặng {s.stage}: {s.n}</span>)}</div>
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <h3>Chấm bài bằng AI</h3>
        <p className="small muted">
          {ai.on ? <>Đang bật, model <b>{ai.model}</b>.</> : <>Đang tắt vì chưa có ANTHROPIC_API_KEY. Khi bật sẽ dùng model <b>{ai.model}</b>.</>}{" "}
          Mỗi người mỗi tuần: Viết {cap(ai.limits.write)}, Nói {cap(ai.limits.speak)}. Cả hệ thống mỗi ngày: {cap(ai.limits.totalPerDay)} (hôm nay đã dùng {ai.today}).
        </p>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={th}>30 ngày qua</th><th style={th}>Lượt</th><th style={th}>Không chấm được</th><th style={th}>Người</th><th style={th}>Token vào / ra</th><th style={th}>Ước tính</th></tr></thead>
          <tbody>
            {ai.rows.length === 0 && <tr><td style={td} colSpan={6}>Chưa có lượt nào.</td></tr>}
            {ai.rows.map((r) => (
              <tr key={r.model + r.kind}><td style={td}>{r.kind === "write" ? "Viết" : "Nói"}<br /><span className="tiny muted">{r.model}</span></td><td style={td}>{r.calls}</td><td style={td}>{r.failed}</td><td style={td}>{r.users}</td>
                <td style={td}>{r.input.toLocaleString("vi-VN")} / {r.output.toLocaleString("vi-VN")}</td><td style={td}>{r.cost === null ? "không rõ giá" : `${r.cost.toFixed(2)} USD`}</td></tr>
            ))}
          </tbody>
        </table>
        {ai.rows.length > 0 && <p className="tiny muted" style={{ margin: "8px 0 0" }}>Tổng khoảng {aiCost.toFixed(2)} USD theo giá niêm yết. Số tiền thật xem ở Claude Console.</p>}
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <h3>Bài học (khó nhất lên đầu)</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={th}>Bài</th><th style={th}>Người học</th><th style={th}>Qua bài</th><th style={th}>Điểm TB</th><th style={th}>Lượt làm</th></tr></thead>
          <tbody>
            {lessons.length === 0 && <tr><td style={td} colSpan={5}>Chưa có ai học.</td></tr>}
            {lessons.map((l) => (
              <tr key={l.id}><td style={td}>{l.stage}. {l.title}</td><td style={td}>{l.learners}</td><td style={td}>{Math.round((l.passed / l.learners) * 100)}%</td><td style={td}>{Math.round(l.avg * 100)}%</td><td style={td}>{l.attempts}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <h3>Câu sai nhiều nhất</h3>
        <p className="small muted">Câu nhiều người sai có thể do giải thích chưa rõ, hoặc đề chưa tốt.</p>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr><th style={th}>Câu</th><th style={th}>Đáp án</th><th style={th}>Số người sai</th></tr></thead>
          <tbody>
            {mistakes.map((m) => {
              const ex = exercisesOf(m.source)[m.ex_index];
              return ex ? (
                <tr key={m.source + m.ex_index}>
                  <td style={td}><span className="tiny muted">{sourceTitle(m.source)}</span><br />{"prompt" in ex ? ex.prompt : ""}</td>
                  <td style={td}>{correctText(ex)}</td><td style={td}>{m.users}</td>
                </tr>
              ) : null;
            })}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
