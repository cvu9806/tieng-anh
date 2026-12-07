"use client";
import { useEffect, useRef, useState } from "react";
import { compareSpeech } from "@/lib/speechScore";
import { saveSpeaking } from "@/app/actions";
import { speak } from "./ExerciseView";
import MicHelp from "./MicHelp";
import MyVoice, { SaveToggle } from "./MyVoice";
import { canRecord, startRecording, uploadRecording, type Recorder, type Recording } from "@/lib/client/recorder";
import { getSaveAudio, setSaveAudio } from "./useDictation";
import { blocksMic, micProblemFromError, micProblemNow, type MicProblem } from "@/lib/client/mic";

type Rec = { start: () => void; stop: () => void; abort: () => void; lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };

export default function Speaking({ sentences }: { sentences: string[] }) {
  const [i, setI] = useState(0);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [said, setSaid] = useState("");
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const recRef = useRef<Rec | null>(null);
  const target = sentences[i];

  const [canRec, setCanRec] = useState(false);
  const [saveOn, setSaveOn] = useState(true);
  const [audio, setAudio] = useState<Recording | null>(null);
  const [saved, setSaved] = useState<"no" | "saving" | "saved" | "failed">("no");
  const recorder = useRef<Recorder | null>(null);
  const lastSaid = useRef<{ text: string; score: number } | null>(null);
  useEffect(() => {
    const p = micProblemNow();
    setProblem(p);
    setSupported(!blocksMic(p));
    setCanRec(canRecord());
    setSaveOn(getSaveAudio());
  }, []);

  const finishAudio = async () => {
    const r = recorder.current;
    recorder.current = null;
    if (!r) return;
    const a = await r.stop();
    if (!a) return;
    setAudio(a);
    const said = lastSaid.current;
    if (said) {
      setSaved("saving");
      const id = await uploadRecording(a, { kind: "read", ref: target, transcript: said.text, score: said.score });
      setSaved(id ? "saved" : "failed");
    }
  };

  const result = said ? compareSpeech(target, said) : null;

  const listen = async () => {
    if (audio) URL.revokeObjectURL(audio.url);
    setAudio(null); setSaved("no"); lastSaid.current = null;
    if (saveOn && canRec) recorder.current = await startRecording();
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) { recorder.current?.cancel(); recorder.current = null; return; }
    const rec = new R();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setSaid(text);
      const r = compareSpeech(target, text);
      lastSaid.current = { text, score: r.score };
      void saveSpeaking(target, text, r.score);
    };
    rec.onerror = (e) => {
      const p = micProblemFromError(e.error);
      setProblem(p);
      if (blocksMic(p)) setSupported(false);
    };
    rec.onend = () => { setListening(false); void finishAudio(); };
    recRef.current = rec;
    setProblem(null);
    setSaid("");
    setListening(true);
    try { rec.start(); } catch { setListening(false); setProblem("other"); }
  };

  const go = (d: number) => { setI((i + d + sentences.length) % sentences.length); setSaid(""); setTyped(""); setAudio(null); setSaved("no"); setProblem((p) => (blocksMic(p) ? p : null)); };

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
          <p className="small">Chưa dùng được micro (xem hướng dẫn bên dưới). Trong lúc đó: đọc to theo mẫu, rồi gõ lại câu vừa đọc để tự kiểm tra.</p>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Gõ lại câu" />
          <button className="btn block" style={{ marginTop: 10 }} onClick={() => setSaid(typed)} disabled={!typed.trim()}>So sánh</button>
        </div>
      ) : (
        <button className={`btn block ${listening ? "orange" : ""}`} style={{ marginTop: 16, minHeight: 64, fontSize: 18 }} onClick={listen} disabled={listening}>
          {listening ? "🎙️ Đang nghe... hãy đọc" : "🎙️ Bấm để nói"}
        </button>
      )}
      {supported !== false && <SaveToggle on={saveOn} onChange={(v) => { setSaveAudio(v); setSaveOn(v); }} available={canRec} />}
      <MyVoice audio={audio} saved={saved} note="Bản ghi được lưu khi máy nghe được câu bạn đọc." />
      <MicHelp problem={problem} />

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
