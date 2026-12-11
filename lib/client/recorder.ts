// Ghi âm bằng MediaRecorder để người học nghe lại giọng mình (chạy ở client).

export type Recording = { blob: Blob; mime: string; secs: number; url: string };
export type Recorder = { stop: () => Promise<Recording | null>; cancel: () => void };

export const MAX_RECORD_SECS = 180;

export function canRecord(): boolean {
  return typeof window !== "undefined" && window.isSecureContext && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
}

// Chrome/Android ghi webm/opus, Safari ghi mp4/aac. Chọn định dạng máy hỗ trợ, ưu tiên nhẹ.
function pickMime(): string | undefined {
  const list = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/ogg;codecs=opus"];
  return list.find((m) => MediaRecorder.isTypeSupported?.(m));
}

/** Bắt đầu ghi. Trả về null nếu máy không cho ghi (không lỗi: nhận dạng giọng nói vẫn chạy). */
export async function startRecording(): Promise<Recorder | null> {
  if (!canRecord()) return null;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    return null;
  }
  const mime = pickMime();
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
  const chunks: Blob[] = [];
  const t0 = Date.now();
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.start(1000);
  const release = () => stream.getTracks().forEach((t) => t.stop());
  const limit = setTimeout(() => { if (rec.state !== "inactive") rec.stop(); }, MAX_RECORD_SECS * 1000);
  let done: Promise<Recording | null> | null = null;
  return {
    stop: () => {
      if (done) return done;
      done = new Promise((resolve) => {
        const finish = () => {
          clearTimeout(limit);
          release();
          const type = rec.mimeType || mime || "audio/webm";
          const blob = new Blob(chunks, { type });
          resolve(blob.size ? { blob, mime: type, secs: Math.round((Date.now() - t0) / 100) / 10, url: URL.createObjectURL(blob) } : null);
        };
        if (rec.state === "inactive") finish();
        else { rec.onstop = finish; rec.stop(); }
      });
      return done;
    },
    cancel: () => { clearTimeout(limit); if (rec.state !== "inactive") rec.stop(); release(); },
  };
}

/** Gửi bản ghi lên server. Trả về id hoặc null nếu lỗi (không chặn việc chấm bài). */
export async function uploadRecording(r: Recording, meta: { kind: "read" | "answer" | "mock" | "weekly"; ref: string; transcript?: string; band?: number | null; score?: number | null }): Promise<number | null> {
  const fd = new FormData();
  fd.append("audio", r.blob, "rec");
  fd.append("kind", meta.kind);
  fd.append("ref", meta.ref.slice(0, 500));
  fd.append("secs", String(r.secs));
  if (meta.transcript) fd.append("transcript", meta.transcript.slice(0, 3000));
  if (meta.band != null) fd.append("band", String(meta.band));
  if (meta.score != null) fd.append("score", String(meta.score));
  try {
    const res = await fetch("/api/recordings", { method: "POST", body: fd });
    if (!res.ok) return null;
    return ((await res.json()) as { id: number }).id;
  } catch {
    return null;
  }
}

/** File webm từ MediaRecorder không ghi độ dài, Chrome báo Infinity. Tua tới cuối một lần để trình duyệt tính lại. */
export function fixDuration(e: { currentTarget: HTMLAudioElement }) {
  const el = e.currentTarget;
  if (el.duration !== Infinity || el.dataset.fixed) return;
  el.dataset.fixed = "1";
  const back = () => { el.removeEventListener("timeupdate", back); el.currentTime = 0; };
  el.addEventListener("timeupdate", back);
  el.currentTime = 1e101;
}
