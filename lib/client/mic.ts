// Kiểm tra micro và nhận dạng giọng nói trên trình duyệt (chỉ chạy ở client).

export type MicProblem = "insecure" | "unsupported" | "denied" | "no-mic" | "network" | "no-speech" | "shared-mic" | "other";

/** Vấn đề có thể biết trước khi bấm ghi âm. */
export function micProblemNow(): MicProblem | null {
  if (typeof window === "undefined") return null;
  // Trình duyệt chỉ cho dùng micro trên https hoặc localhost.
  if (!window.isSecureContext) return "insecure";
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  if (!w.SpeechRecognition && !w.webkitSpeechRecognition) return "unsupported";
  return null;
}

/** Đổi mã lỗi của SpeechRecognition sang loại vấn đề. */
export function micProblemFromError(code: string): MicProblem {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return typeof window !== "undefined" && !window.isSecureContext ? "insecure" : "denied";
    case "audio-capture": return "no-mic";
    case "network": return "network";
    case "no-speech": return "no-speech";
    default: return "other";
  }
}

/** Vấn đề nào khiến không ghi âm được (khác với "chưa nghe rõ", chỉ cần thử lại). */
export const blocksMic = (p: MicProblem | null) => p === "insecure" || p === "unsupported" || p === "denied" || p === "no-mic";
