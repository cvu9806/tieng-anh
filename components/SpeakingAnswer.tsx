"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { gradeSpeakingAnswer } from "@/app/actions";
import type { SpeakingFeedback } from "@/lib/speakingFeedback";
import { speak } from "./ExerciseView";

type Rec = { start: () => void; stop: () => void; lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] & { length: number } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };

export default function SpeakingAnswer({ questions }: { questions: string[] }) {
  const [qi, setQi] = useState(0);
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
  const next = () => { setQi((qi + 1) % questions.length); setText(""); setFb(null); setSecs(null); setErr(null); };

  return (
    <div>
      <div className="card">
        <p className="tag">Speaking Part 1 · câu {qi + 1}/{questions.length}</p>
        <p style={{ fontSize: 20, fontWeight: 600 }}>{questions[qi]}</p>
        <button className="speak-btn" onClick={() => speak(questions[qi])}>▶ Nghe câu hỏi</button>
        <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>Trả lời 2–3 câu: trả lời thẳng, nêu lý do, thêm ví dụ.</p>
      </div>
      {supported !== false && (
        rec
          ? <button className="btn orange block" style={{ marginTop: 12, minHeight: 64 }} onClick={stop}>⏹ Dừng (đang ghi)</button>
          : <button className="btn block" style={{ marginTop: 12, minHeight: 64 }} onClick={begin}>🎙️ Bấm và trả lời</button>
      )}
      <div className="card" style={{ padding: 10 }}>
        <textarea aria-label="Câu trả lời" style={{ minHeight: 110, border: 0 }} value={text}
          placeholder={supported === false ? "Trình duyệt này không nhận giọng nói. Bạn nói to rồi gõ lại câu trả lời ở đây." : "Lời bạn nói sẽ hiện ở đây. Có thể sửa nếu máy nghe nhầm."}
          onChange={(e) => setText(e.target.value)} />
      </div>
      {err && <div className="error" style={{ marginTop: 12 }}>{err}</div>}
      <button className="btn block" style={{ marginTop: 12 }} disabled={rec || pending || text.trim().split(/\s+/).length < 3}
        onClick={() => start(async () => { try { setFb(await gradeSpeakingAnswer(qi, text, secs)); } catch { setErr("Chưa chấm được, thử lại nhé."); } })}>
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
