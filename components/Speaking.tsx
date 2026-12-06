"use client";
import { useEffect, useRef, useState } from "react";
import { compareSpeech } from "@/lib/speechScore";
import { saveSpeaking } from "@/app/actions";
import { speak } from "./ExerciseView";

type Rec = { start: () => void; stop: () => void; abort: () => void; lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };

export default function Speaking({ sentences }: { sentences: string[] }) {
  const [i, setI] = useState(0);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [said, setSaid] = useState("");
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const recRef = useRef<Rec | null>(null);
  const target = sentences[i];

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const result = said ? compareSpeech(target, said) : null;

  const listen = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return;
    const rec = new R();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setSaid(text);
      const r = compareSpeech(target, text);
      void saveSpeaking(target, text, r.score);
    };
    rec.onerror = (e) => setErr(e.error === "not-allowed" ? "Bạn cần cho phép dùng micro." : "Không nghe rõ, thử lại nhé.");
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setErr(null);
    setSaid("");
    setListening(true);
    rec.start();
  };

  const go = (d: number) => { setI((i + d + sentences.length) % sentences.length); setSaid(""); setTyped(""); setErr(null); };

  return (
    <div>
      <div className="card center">
        <p className="small muted">Câu {i + 1}/{sentences.length}</p>
        <p style={{ fontSize: 22, fontWeight: 600 }}>
          {result ? result.words.map((w, k) => (
            <span key={k} style={{ color: w.ok ? "var(--green)" : "var(--red)", textDecoration: w.ok ? "none" : "underline" }}>{w.w} </span>
          )) : target}
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="speak-btn" onClick={() => speak(target)}>▶ Nghe mẫu</button>
          <button className="speak-btn" onClick={() => speak(target, 0.65)}>🐢 Chậm</button>
        </div>
      </div>

      {supported === false ? (
        <div className="card">
          <p className="small">Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Bạn đọc to theo mẫu, rồi gõ lại câu vừa đọc để tự kiểm tra chính tả nghe.</p>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Gõ lại câu" />
          <button className="btn block" style={{ marginTop: 10 }} onClick={() => setSaid(typed)} disabled={!typed.trim()}>So sánh</button>
        </div>
      ) : (
        <button className={`btn block ${listening ? "orange" : ""}`} style={{ marginTop: 16, minHeight: 64, fontSize: 18 }} onClick={listen} disabled={listening}>
          {listening ? "🎙️ Đang nghe... hãy đọc" : "🎙️ Bấm để nói"}
        </button>
      )}
      {err && <div className="error" style={{ marginTop: 12 }}>{err}</div>}

      {result && (
        <div className={result.score >= 0.8 ? "ok" : "error"} style={{ marginTop: 12 }}>
          <b>{Math.round(result.score * 100)}% từ khớp.</b> {result.score >= 0.8 ? "Rất tốt!" : "Từ gạch đỏ là máy chưa nghe ra. Nghe mẫu rồi thử lại."}
          <div className="small" style={{ color: "var(--ink)", marginTop: 4 }}>Máy nghe được: “{said}”</div>
        </div>
      )}

      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn ghost grow" onClick={() => go(-1)}>← Câu trước</button>
        <button className="btn ghost grow" onClick={() => go(1)}>Câu sau →</button>
      </div>
      <p className="tiny muted" style={{ marginTop: 12 }}>Phần này so khớp từng từ. Chấm phát âm chi tiết (âm cuối, trọng âm) cần dịch vụ chấm phát âm riêng, sẽ làm ở đợt sau.</p>
    </div>
  );
}
