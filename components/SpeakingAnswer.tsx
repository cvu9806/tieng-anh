"use client";
import { useEffect, useState, useTransition } from "react";
import { useDictation } from "./useDictation";
import MicHelp from "./MicHelp";
import MyVoice, { SaveToggle } from "./MyVoice";
import { uploadRecording } from "@/lib/client/recorder";
import { gradeSpeakingAnswer } from "@/app/actions";
import type { SpeakingFeedback } from "@/lib/speakingFeedback";
import { speak } from "./ExerciseView";
import type { SpeakingQuestion } from "@/content/practice";
import { aiLabel, type AiStatus } from "@/lib/aiConfig";
import CopyForClaude from "./CopyForClaude";

const PART_TIP = {
  1: "Trả lời 2–3 câu: trả lời thẳng, nêu lý do, thêm ví dụ.",
  2: "Có 1 phút chuẩn bị, rồi nói 1–2 phút. Đi qua lần lượt các gợi ý trên thẻ, đừng dừng trước khi hết ý.",
  3: "Trả lời 4–6 câu: ý chính → lý do → ví dụ chung → so sánh hoặc dự đoán (That said, ...).",
} as const;

export default function SpeakingAnswer({ questions: all, ai, defaultPart }: { questions: SpeakingQuestion[]; ai: AiStatus; defaultPart: 1 | 2 | 3 }) {
  const [part, setPart] = useState<1 | 2 | 3>(defaultPart);
  const questions = all.filter((q) => q.part === part);
  const [qi, setQi] = useState(0);
  const [prep, setPrep] = useState<number | null>(null);
  const d = useDictation();
  const { supported, text, setText, secs } = d;
  const rec = d.recording;
  const [fb, setFb] = useState<SpeakingFeedback | null>(null);
  const [graded, setGraded] = useState<{ text: string; secs: number | null }>({ text: "", secs: null });
  const [left, setLeft] = useState(ai.left);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState<"no" | "saving" | "saved" | "failed">("no");
  const begin = () => { setErr(null); setFb(null); setSaved("no"); void d.start(); };
  const stop = d.stop;

  useEffect(() => {
    if (prep === null || prep <= 0) return;
    const id = setTimeout(() => setPrep(prep - 1), 1000);
    return () => clearTimeout(id);
  }, [prep]);
  const choosePart = (p: 1 | 2 | 3) => { setPart(p); setQi(0); d.reset(); setFb(null); setSaved("no"); setErr(null); setPrep(null); };
  const cur = questions[qi % questions.length];
  const next = () => { setQi((qi + 1) % questions.length); d.reset(); setFb(null); setSaved("no"); setErr(null); setPrep(null); };

  return (
    <div>
      <div className="chips" style={{ marginBottom: 10 }}>
        {([1, 2, 3] as const).map((p) => (
          <button key={p} aria-pressed={part === p} className={`chip ${part === p ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }} onClick={() => choosePart(p)}>Part {p}</button>
        ))}
      </div>
      <div className="card">
        <p className="tag">Speaking Part {part} · câu {qi + 1}/{questions.length}</p>
        <p style={{ fontSize: 20, fontWeight: 600 }}>{cur.q}</p>
        {cur.cue && (
          <>
            <p className="small" style={{ marginBottom: 4 }}>You should say:</p>
            <ul className="small" style={{ marginTop: 0, paddingLeft: 18 }}>{cur.cue.map((c) => <li key={c}>{c}</li>)}</ul>
          </>
        )}
        <button className="speak-btn" onClick={() => speak(cur.cue ? `${cur.q} You should say: ${cur.cue.join(", ")}.` : cur.q)}>▶ Nghe câu hỏi</button>
        {part === 2 && (
          prep === null
            ? <button className="btn ghost block" style={{ marginTop: 10 }} onClick={() => setPrep(60)}>⏱ Bắt đầu 1 phút chuẩn bị</button>
            : <p className="small" style={{ marginTop: 10, marginBottom: 0, fontWeight: 600 }}>{prep > 0 ? `Chuẩn bị: còn ${prep} giây. Ghi nhanh 1 từ khóa cho mỗi gợi ý.` : "Hết giờ chuẩn bị. Bấm ghi âm và nói 1–2 phút."}</p>
        )}
        <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>{PART_TIP[part]}</p>
      </div>
      {(supported !== false || d.canRec) && (
        rec
          ? <button className="btn orange block" style={{ marginTop: 12, minHeight: 64 }} onClick={stop}>⏹ Dừng (đang ghi)</button>
          : <button className="btn block" style={{ marginTop: 12, minHeight: 64 }} onClick={begin}>🎙️ Bấm và trả lời</button>
      )}
      <SaveToggle on={d.saveAudio} onChange={d.toggleSave} available={d.canRec} />
      <MyVoice audio={d.audio} saved={saved} />
      <div className="card" style={{ padding: 10 }}>
        <textarea aria-label="Câu trả lời" style={{ minHeight: part === 2 ? 200 : 110, border: 0 }} value={text}
          placeholder={supported === false ? "Trình duyệt này không nhận giọng nói. Bạn nói to rồi gõ lại câu trả lời ở đây." : "Lời bạn nói sẽ hiện ở đây. Có thể sửa nếu máy nghe nhầm."}
          onChange={(e) => setText(e.target.value)} />
      </div>
      <MicHelp problem={d.problem} />
      {err && <div className="error" style={{ marginTop: 12 }}>{err}</div>}
      <button className="btn block" style={{ marginTop: 12 }} disabled={rec || pending || text.trim().split(/\s+/).length < 3}
        onClick={() => start(async () => {
          try {
            const f = await gradeSpeakingAnswer(cur.id, text, secs);
            setFb(f);
            setGraded({ text, secs });
            if (f.aiLeft !== undefined) setLeft(f.aiLeft);
            if (d.audio && d.saveAudio && saved !== "saved") {
              setSaved("saving");
              const id = await uploadRecording(d.audio, { kind: "answer", ref: `Part ${cur.part}: ${cur.q}`, transcript: text, band: Math.floor(((f.bandLow + f.bandHigh) / 2) * 2) / 2 });
              setSaved(id ? "saved" : "failed");
            }
          } catch { setErr("Chưa chấm được, thử lại nhé."); }
        })}>
        {pending ? "Đang nhận xét..." : "Nhận xét câu trả lời"}
      </button>
      <p className="tiny muted center" style={{ marginTop: 6 }}>{aiLabel("speak", { ...ai, left })}</p>
      {fb && (
        <div style={{ marginTop: 14 }}>
          <div className="card blue center">
            <p className="small muted" style={{ marginBottom: 2 }}>Band ước tính (không tính phát âm)</p>
            <h1 style={{ color: "#fff", marginBottom: 0 }}>{fb.bandLow.toFixed(1)} – {fb.bandHigh.toFixed(1)}</h1>
            <p className="tiny muted" style={{ marginBottom: 0 }}>{fb.source === "ai" ? "Nhận xét bằng AI" : "Nhận xét sơ bộ theo quy tắc"} · {fb.words} từ{fb.wpm ? ` · ${fb.wpm} từ/phút` : ""}</p>
          </div>
          {fb.notice && <p className="card small">{fb.notice}</p>}
          <div className="card">
            {fb.points.map((p) => <div key={p.name} className="example small row"><span>{p.ok ? "✅" : "⚠️"}</span><span className="grow"><b>{p.name}:</b> {p.note}</span></div>)}
          </div>
          {fb.suggestions.length > 0 && <div className="card"><h3>Gợi ý</h3><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{fb.suggestions.map((s) => <li key={s}>{s}</li>)}</ul></div>}
          <CopyForClaude kind="speak" part={cur.part} task={cur.cue ? `${cur.q} You should say: ${cur.cue.join("; ")}.` : cur.q} text={graded.text} seconds={graded.secs} />
          {cur.sample && (
            <div className="card">
              <h3>Câu trả lời mẫu</h3>
              <p className="small muted" style={{ marginBottom: 6 }}>Nghe và so với câu của bạn: mẫu trả lời thẳng, giải thích, rồi thêm ví dụ.</p>
              <p className="small" style={{ marginBottom: 8 }}>{cur.sample}</p>
              <button className="speak-btn" onClick={() => speak(cur.sample!)}>▶ Nghe mẫu</button>
            </div>
          )}
          {fb.better && (
            <div className="card">
              <h3>Câu trả lời mẫu tốt hơn</h3>
              <p className="small" style={{ marginBottom: 8 }}>{fb.better}</p>
              <button className="speak-btn" onClick={() => speak(fb.better!)}>▶ Nghe</button>
            </div>
          )}
        </div>
      )}
      <button className="btn ghost block" style={{ marginTop: 14 }} onClick={next}>Câu hỏi khác →</button>
    </div>
  );
}
