"use client";
import { useState } from "react";
import Link from "next/link";
import { compareSpeech } from "@/lib/speechScore";
import { dictationHints, type DictItem } from "@/lib/dictation";
import { saveDictation } from "@/app/actions";
import { speak } from "./ExerciseView";
import VoiceSettings from "./VoiceSettings";

export default function Dictation({ items }: { items: DictItem[] }) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [plays, setPlays] = useState(0);
  const [res, setRes] = useState<ReturnType<typeof compareSpeech> | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [showVoice, setShowVoice] = useState(false);
  const item = items[i];

  if (!item) {
    const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0;
    const hints = dictationHints(missed);
    return (
      <div>
        <div className="card blue center">
          <p className="small muted" style={{ marginBottom: 2 }}>Bạn nghe đúng</p>
          <h1 style={{ color: "#fff", marginBottom: 0 }}>{avg}%</h1>
          <p className="tiny muted" style={{ marginBottom: 0 }}>{scores.length} câu</p>
        </div>
        {hints.length > 0 && <div className="card"><h3>Lỗi nghe hay gặp</h3><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{hints.map((h) => <li key={h}>{h}</li>)}</ul></div>}
        {missed.length > 0 && <div className="card"><h3>Từ bạn nghe sót</h3><p className="small" style={{ marginBottom: 0 }}>{[...new Set(missed)].slice(0, 20).join(", ")}</p></div>}
        <div className="stack" style={{ marginTop: 12 }}>
          <button className="btn block" onClick={() => { setI(0); setScores([]); setMissed([]); setRes(null); setTyped(""); setPlays(0); }}>Làm lại</button>
          <Link href="/practice" className="btn ghost block">Về Luyện</Link>
        </div>
      </div>
    );
  }

  const check = () => {
    const r = compareSpeech(item.en, typed);
    setRes(r);
    setScores((s) => [...s, r.score]);
    setMissed((m) => [...m, ...r.words.filter((w) => !w.ok).map((w) => w.w)]);
    void saveDictation(r.score);
  };
  const next = () => { setI(i + 1); setTyped(""); setRes(null); setPlays(0); };

  return (
    <div>
      <div className="row between" style={{ marginBottom: 10 }}>
        <span className="small muted">Câu {i + 1}/{items.length}</span>
        <button className="linkbtn small" onClick={() => setShowVoice(!showVoice)}>⚙️ Giọng đọc</button>
      </div>
      {showVoice && <div className="card"><VoiceSettings compact /></div>}
      <div className="card center">
        <p className="small muted">Nghe rồi gõ lại đúng câu bạn nghe được.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button className="speak-btn" onClick={() => { setPlays(plays + 1); speak(item.en, 0.95); }}>▶ Nghe{plays ? ` (${plays})` : ""}</button>
          <button className="speak-btn" onClick={() => { setPlays(plays + 1); speak(item.en, 0.65); }}>🐢 Chậm</button>
        </div>
      </div>
      <div className="card" style={{ padding: 10 }}>
        <textarea aria-label="Câu bạn nghe được" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!res}
          placeholder="Gõ câu tiếng Anh bạn nghe được..." style={{ border: 0, minHeight: 80 }} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      </div>
      {!res ? (
        <button className="btn block" disabled={!typed.trim()} onClick={check}>Kiểm tra</button>
      ) : (
        <>
          <div className={`feedback ${res.score >= 0.8 ? "right" : "wrong"}`} role="status">
            <h3>{res.score === 1 ? "Chính xác hoàn toàn! 🎉" : `Đúng ${Math.round(res.score * 100)}% số từ`}</h3>
            <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
              {res.words.map((w, k) => <span key={k} style={{ color: w.ok ? "var(--green)" : "var(--red)", textDecoration: w.ok ? "none" : "underline" }}>{w.w} </span>)}
            </p>
            {item.vi && <p className="small muted" style={{ marginBottom: 8 }}>{item.vi}</p>}
            <p className="tiny muted">Từ gạch đỏ là từ bạn nghe sót hoặc viết sai. Bấm Nghe lại để nghe chỗ đó.</p>
            <button className="btn block" onClick={next}>{i + 1 < items.length ? "Câu tiếp" : "Xem kết quả"}</button>
          </div>
        </>
      )}
    </div>
  );
}
