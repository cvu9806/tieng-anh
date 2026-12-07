"use client";
import Link from "next/link";
import { fixDuration, type Recording } from "@/lib/client/recorder";

/** Công tắc "Lưu ghi âm" hiển thị gần nút ghi âm. */
export function SaveToggle({ on, onChange, available }: { on: boolean; onChange: (v: boolean) => void; available: boolean }) {
  if (!available) return null;
  return (
    <label className="row small muted" style={{ gap: 8, marginTop: 8, cursor: "pointer" }}>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18 }} />
      <span>Lưu ghi âm để nghe lại</span>
    </label>
  );
}

/** Nghe lại giọng mình ngay sau khi nói, kèm trạng thái đã lưu. */
export default function MyVoice({ audio, saved, note = "Bản ghi được lưu khi bạn bấm nhận xét." }: { audio: Recording | null; saved: "no" | "saving" | "saved" | "failed"; note?: string }) {
  if (!audio) return null;
  return (
    <div className="card my-voice" style={{ marginTop: 12 }}>
      <p className="tag" style={{ marginBottom: 6 }}>🎧 Giọng của bạn · {audio.secs.toFixed(0)} giây</p>
      <audio controls src={audio.url} style={{ width: "100%" }} preload="metadata" onLoadedMetadata={fixDuration} />
      <p className="tiny muted" style={{ marginBottom: 0, marginTop: 6 }}>
        {saved === "saved" ? <>Đã lưu vào <Link href="/practice/recordings">Bản ghi của tôi</Link>.</>
          : saved === "saving" ? "Đang lưu..."
          : saved === "failed" ? "Chưa lưu được bản ghi (vẫn nghe lại được ở đây)."
          : note}
      </p>
    </div>
  );
}
