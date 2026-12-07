"use client";
import { useEffect, useState } from "react";
import { DEFAULT_PREFS, englishVoices, getPrefs, setPrefs, speakText, type VoicePrefs } from "@/lib/client/voice";

const SPEEDS = [{ v: 0.8, l: "Chậm" }, { v: 1, l: "Vừa" }, { v: 1.15, l: "Nhanh như thi" }];

/** Chọn giọng Mỹ/Anh và tốc độ đọc, lưu trên máy người học. */
export default function VoiceSettings({ compact = false }: { compact?: boolean }) {
  const [p, setP] = useState<VoicePrefs>(DEFAULT_PREFS);
  const [voiceName, setVoiceName] = useState<string | null>(null);
  const [ok, setOk] = useState(true);
  useEffect(() => {
    setP(getPrefs());
    if (!("speechSynthesis" in window)) { setOk(false); return; }
    const upd = () => setVoiceName(englishVoices(getPrefs().accent)[0]?.name ?? null);
    upd();
    window.speechSynthesis.addEventListener?.("voiceschanged", upd);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", upd);
  }, []);
  const change = (x: Partial<VoicePrefs>) => {
    setPrefs(x);
    const n = getPrefs();
    setP(n);
    setVoiceName(englishVoices(n.accent)[0]?.name ?? null);
  };
  if (!ok) return <p className="small muted">Trình duyệt này không đọc được tiếng Anh thành tiếng. Hãy dùng Chrome hoặc Safari.</p>;
  return (
    <div className={compact ? "" : "card"}>
      {!compact && <h3>Giọng đọc</h3>}
      <div className="chips" style={{ marginBottom: 8 }} role="group" aria-label="Giọng">
        {(["us", "uk"] as const).map((a) => (
          <button key={a} type="button" aria-pressed={p.accent === a} className={`chip ${p.accent === a ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }}
            onClick={() => change({ accent: a })}>{a === "us" ? "🇺🇸 Giọng Mỹ" : "🇬🇧 Giọng Anh"}</button>
        ))}
      </div>
      <div className="chips" style={{ marginBottom: 8 }} role="group" aria-label="Tốc độ">
        {SPEEDS.map((s) => (
          <button key={s.v} type="button" aria-pressed={p.speed === s.v} className={`chip ${p.speed === s.v ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }}
            onClick={() => change({ speed: s.v })}>{s.l}</button>
        ))}
      </div>
      <div className="row between">
        <span className="tiny muted" style={{ marginRight: 8 }}>{voiceName ? `Đang dùng: ${voiceName}` : "Máy chưa có giọng tiếng Anh riêng, sẽ dùng giọng mặc định."}</span>
        <button type="button" className="speak-btn" style={{ whiteSpace: "nowrap", flexShrink: 0 }} onClick={() => speakText("Hello! This is how I sound. Let's practise English together.")}>▶ Nghe thử</button>
      </div>
      {!compact && <p className="tiny muted" style={{ marginBottom: 0 }}>Bài nghe trong app dùng audio thật với nhiều giọng Anh và Mỹ như đề IELTS; tốc độ chọn ở đây áp dụng cho mọi bài. Giọng Mỹ/Anh ở trên dùng cho những câu chưa có audio (đọc bằng giọng của máy). Lựa chọn được lưu trên máy này.</p>}
    </div>
  );
}
