"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { speak } from "./ExerciseView";
import { fixDuration } from "@/lib/client/recorder";

export type RecItem = { id: number; kind: string; ref: string; transcript: string | null; band: number | null; score: number | null; secs: number | null; created_at: string };

const KIND = { read: "Đọc theo mẫu", answer: "Trả lời IELTS", mock: "Thi thử", weekly: "Bài nộp tuần" } as Record<string, string>;

export default function RecordingItem({ r }: { r: RecItem }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [showText, setShowText] = useState(false);
  const del = async () => {
    setBusy(true);
    await fetch(`/api/recordings/${r.id}`, { method: "DELETE" });
    router.refresh();
  };
  // created_at là giờ UTC của SQLite: đổi sang giờ Việt Nam, dạng 07/12 06:57.
  const d = new Date(new Date(r.created_at.replace(" ", "T") + "Z").getTime() + 7 * 3600 * 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  const when = `${two(d.getUTCDate())}/${two(d.getUTCMonth() + 1)} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
  const model = r.kind === "read" ? r.ref : null;
  return (
    <div className="card rec-item">
      <div className="row between">
        <span className="tag" style={{ marginBottom: 0 }}>{KIND[r.kind] ?? r.kind} · {when}{r.secs ? ` · ${Math.round(r.secs)} giây` : ""}</span>
        {r.band != null && <span className="chip">Band {r.band.toFixed(1)}</span>}
        {r.score != null && <span className={`chip ${r.score >= 0.8 ? "green" : "grey"}`}>{Math.round(r.score * 100)}% từ khớp</span>}
      </div>
      <p style={{ fontWeight: 600, margin: "8px 0" }}>{r.ref}</p>
      <audio controls preload="none" src={`/api/recordings/${r.id}`} style={{ width: "100%" }} onLoadedMetadata={fixDuration} />
      <div className="row wrap" style={{ marginTop: 8, gap: 8 }}>
        {model && <button className="speak-btn" onClick={() => speak(model)}>▶ So với giọng mẫu</button>}
        {r.transcript && <button className="linkbtn small" onClick={() => setShowText(!showText)}>{showText ? "Ẩn chữ" : "Máy nghe được gì?"}</button>}
        <button className="linkbtn small" style={{ marginLeft: "auto", color: "var(--red)" }} disabled={busy} onClick={del}>{busy ? "Đang xóa..." : "Xóa"}</button>
      </div>
      {showText && r.transcript && <p className="small muted" style={{ marginTop: 6, marginBottom: 0 }}>“{r.transcript}”</p>}
    </div>
  );
}
