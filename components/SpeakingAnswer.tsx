"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { gradeSpeakingAnswer } from "@/app/actions";
import type { SpeakingFeedback } from "@/lib/speakingFeedback";
import { speak } from "./ExerciseView";
import type { SpeakingQuestion } from "@/content/practice";

type Rec = { start: () => void; stop: () => void; lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] & { length: number } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };

const PART_TIP = {
  1: "Trả lời 2–3 câu: trả lời thẳng, nêu lý do, thêm ví dụ.",
  2: "Có 1 phút chuẩn bị, rồi nói 1–2 phút. Đi qua lần lượt các gợi ý trên thẻ, đừng dừng trước khi hết ý.",
  3: "Trả lời 4–6 câu: ý chính → lý do → ví dụ chung → so sánh hoặc dự đoán (That said, ...).",
} as const;

export default function SpeakingAnswer({ questions: all, defaultPart }: { questions: SpeakingQuestion[]; defaultPart: 1 | 2 | 3 }) {
  const [part, setPart] = useState<1 | 2 | 3>(defaultPart);
  const questions = all.filter((q) => q.part === part);
  const [qi, setQi] = useState(0);
  const [prep, setPrep] = useState<number | null>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [rec, setRec] = useState(false);
  const [text, setText] = useState("");
  const [secs, setSecs] = useState<number | null>(null);
  const [fb, setFb] = useState<SpeakingFeedback | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const r = useRef<Rec | null>(null);
  const t0 = useRef(0);
  const finalText = useRef("");

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const begin = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return;
    const x = new R();
    x.lang = "en-US"; x.continuous = true; x.interimResults = true;
    finalText.current = "";
    x.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const tr = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText.current += tr + " "; else interim += tr;
      }
      setText((finalText.current + interim).trim());
    };
    x.onerror = (e) => setErr(e.error === "not-allowed" ? "Bạn cần cho phép dùng micro." : "Máy chưa nghe rõ, thử lại nhé.");
    x.onend = () => { setRec(false); setSecs((Date.now() - t0.current) / 1000); };
    r.current = x; t0.current = Date.now();
    setErr(null); setFb(null); setText(""); setRec(true);
    x.start();
  };
  const stop = () => r.current?.stop();
  useEffect(() => {
    if (prep === null || prep <= 0) return;
    const id = setTimeout(() => setPrep(prep - 1), 1000);
    return () => clearTimeout(id);
  }, [prep]);
  const choosePart = (p: 1 | 2 | 3) => { setPart(p); setQi(0); setText(""); setFb(null); setSecs(null); setErr(null); setPrep(null); };
  const cur = questions[qi % questions.length];
  const next = () => { setQi((qi + 1) % questions.length); setText(""); setFb(null); setSecs(null); setErr(null); setPrep(null); };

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
      {supported !== false && (
        rec
          ? <button className="btn orange block" style={{ marginTop: 12, minHeight: 64 }} onClick={stop}>⏹ Dừng (đang ghi)</button>
          : <button className="btn block" style={{ marginTop: 12, minHeight: 64 }} onClick={begin}>🎙️ Bấm và trả lời</button>
      )}
      <div className="card" style={{ padding: 10 }}>
        <textarea aria-label="Câu trả lời" style={{ minHeight: part === 2 ? 200 : 110, border: 0 }} value={text}
          placeholder={supported === false ? "Trình duyệt này không nhận giọng nói. Bạn nói to rồi gõ lại câu trả lời ở đây." : "Lời bạn nói sẽ hiện ở đây. Có thể sửa nếu máy nghe nhầm."}
          onChange={(e) => setText(e.target.value)} />
      </div>
      {err && <div className="error" style={{ marginTop: 12 }}>{err}</div>}
      <button className="btn block" style={{ marginTop: 12 }} disabled={rec || pending || text.trim().split(/\s+/).length < 3}
        onClick={() => start(async () => { try { setFb(await gradeSpeakingAnswer(cur.id, text, secs)); } catch { setErr("Chưa chấm được, thử lại nhé."); } })}>
        {pending ? "Đang nhận xét..." : "Nhận xét câu trả lời"}
      </button>
      {fb && (
        <div style={{ marginTop: 14 }}>
          <div className="card blue center">
            <p className="small muted" style={{ marginBottom: 2 }}>Band ước tính (không tính phát âm)</p>
            <h1 style={{ color: "#fff", marginBottom: 0 }}>{fb.bandLow.toFixed(1)} – {fb.bandHigh.toFixed(1)}</h1>
            <p className="tiny muted" style={{ marginBottom: 0 }}>{fb.source === "ai" ? "Nhận xét bằng AI" : "Nhận xét sơ bộ theo quy tắc"} · {fb.words} từ{fb.wpm ? ` · ${fb.wpm} từ/phút` : ""}</p>
          </div>
          <div className="card">
            {fb.points.map((p) => <div key={p.name} className="example small row"><span>{p.ok ? "✅" : "⚠️"}</span><span className="grow"><b>{p.name}:</b> {p.note}</span></div>)}
          </div>
          {fb.suggestions.length > 0 && <div className="card"><h3>Gợi ý</h3><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{fb.suggestions.map((s) => <li key={s}>{s}</li>)}</ul></div>}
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
