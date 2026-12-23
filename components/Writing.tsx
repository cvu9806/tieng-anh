"use client";
import { useState, useTransition } from "react";
import type { WritingPrompt } from "@/content/practice";
import type { WritingFeedback } from "@/lib/writingHeuristic";
import { submitWriting } from "@/app/actions";
import { aiLabel, type AiStatus } from "@/lib/aiConfig";
import CopyForClaude from "./CopyForClaude";

export default function Writing({ prompts, ai }: { prompts: WritingPrompt[]; ai: AiStatus }) {
  const [pid, setPid] = useState(prompts[0]?.id);
  const [text, setText] = useState("");
  const [fb, setFb] = useState<WritingFeedback | null>(null);
  const [graded, setGraded] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const p = prompts.find((x) => x.id === pid)!;
  const status = fb?.aiLeft !== undefined ? { ...ai, left: fb.aiLeft } : ai;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div>
      <div className="chips" style={{ marginBottom: 12 }}>
        {prompts.map((x) => (
          <button key={x.id} className={`chip ${x.id === pid ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }}
            onClick={() => { setPid(x.id); setFb(null); }}>{x.title}</button>
        ))}
      </div>
      <div className="card">
        <p className="tag">Đề bài · tối thiểu {p.minWords} từ</p>
        <p style={{ fontWeight: 600 }}>{p.task}</p>
        <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>{p.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        {p.model && <p className="tiny muted" style={{ margin: "8px 0 0" }}>Có bài mẫu {p.model.band}, hiện sau khi bạn nộp bài: tự viết trước rồi so sánh sẽ nhớ lâu hơn.</p>}
      </div>
      <div className="card" style={{ padding: 10 }}>
        <textarea aria-label="Bài viết" value={text} onChange={(e) => setText(e.target.value)} placeholder="Viết bài bằng tiếng Anh ở đây..." style={{ border: 0 }} />
        <div className="row between small muted" style={{ padding: "0 4px" }}>
          <span>{words} từ</span>
          <span>{aiLabel("write", status)}</span>
        </div>
      </div>
      {err && <div className="error" style={{ marginTop: 12 }}>{err}</div>}
      <button className="btn block" style={{ marginTop: 12 }} disabled={words < 5 || pending}
        onClick={() => start(async () => { try { setErr(null); setFb(await submitWriting(p.id, text)); setGraded(text); } catch { setErr("Nộp chưa được, thử lại nhé."); } })}>
        {pending ? "Đang chấm..." : "Nộp bài"}
      </button>

      {fb && (
        <div style={{ marginTop: 16 }}>
          <div className="card blue center">
            <p className="small muted" style={{ marginBottom: 2 }}>Band ước tính</p>
            <h1 style={{ color: "#fff", marginBottom: 0 }}>{fb.bandLow.toFixed(1)} – {fb.bandHigh.toFixed(1)}</h1>
            <p className="tiny muted" style={{ marginBottom: 0 }}>{fb.source === "ai" ? "Chấm bằng AI" : "Chấm sơ bộ theo quy tắc, chỉ để tham khảo"} · {fb.words} từ</p>
          </div>
          {fb.notice && <p className="card small">{fb.notice}</p>}
          <div className="card">
            <h3>Theo tiêu chí</h3>
            {fb.criteria.map((c) => (
              <div key={c.name} className="example small row">
                <span>{c.ok ? "✅" : "⚠️"}</span><span className="grow"><b>{c.name}:</b> {c.note}</span>
              </div>
            ))}
          </div>
          {fb.suggestions.length > 0 && (
            <div className="card">
              <h3>Gợi ý sửa</h3>
              <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{fb.suggestions.map((s) => <li key={s} style={{ marginBottom: 6 }}>{s}</li>)}</ul>
            </div>
          )}
          <CopyForClaude kind="write" task={p.task} text={graded} minWords={p.minWords} />
          {p.model && (
            <details className="card" open>
              <summary style={{ cursor: "pointer" }}><b>Bài mẫu tham khảo · {p.model.band}</b></summary>
              <p className="small muted" style={{ margin: "8px 0" }}>Đặt bài của bạn cạnh bài mẫu: mẫu mở bài, nối ý và dùng từ thế nào? Chọn 1–2 điểm để áp dụng ở bài sau.</p>
              {p.model.text.split("\n").filter(Boolean).map((para, i) => <p key={i} className="small" style={{ marginBottom: 8 }}>{para}</p>)}
              <h3 style={{ marginTop: 12 }}>Điểm hay</h3>
              <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{p.model.notes.map((n) => <li key={n}>{n}</li>)}</ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
