// Nhận xét sơ bộ cho câu trả lời Speaking Part 1/2/3 (không dùng AI): độ dài, lý do, ví dụ, từ lặp, câu phức.
import { checkEnglish } from "./textCheck.ts";

export type SpeakingFeedback = {
  bandLow: number; bandHigh: number; words: number; wpm: number | null;
  points: { name: string; ok: boolean; note: string }[];
  suggestions: string[]; better?: string; source: "heuristic" | "ai";
  notice?: string; aiLeft?: number | null;
};

// Độ dài tối thiểu theo phần thi: Part 1 2–3 câu, Part 2 nói 1–2 phút, Part 3 4–6 câu.
const LEN_HINT = { 1: "nên nói 2–3 câu (khoảng 25–50 từ)", 2: "Part 2 cần nói 1–2 phút (khoảng 150–250 từ)", 3: "Part 3 nên nói 4–6 câu (khoảng 60–120 từ)" } as const;
export const MIN_WORDS: Record<1 | 2 | 3, number> = { 1: 25, 2: 120, 3: 50 };

export function speakingHeuristic(transcript: string, seconds: number | null, part: 1 | 2 | 3 = 1): SpeakingFeedback {
  const t = transcript.trim().toLowerCase();
  const tokens = t.match(/[a-z']+/g) ?? [];
  const words = tokens.length;
  const wpm = seconds && seconds > 3 ? Math.round((words / seconds) * 60) : null;
  const reason = /\b(because|since|so|as|that's why)\b/.test(t);
  const example = /\b(for example|for instance|like|last (week|month|year|weekend)|yesterday|usually|every)\b/.test(t);
  const unique = new Set(tokens).size;
  const min = MIN_WORDS[part];
  const complex = /\b(whereas|although|though|which|unless|if|while|compared (to|with)|that said|on the other hand)\b/.test(t);
  const points: SpeakingFeedback["points"] = [
    { name: "Độ dài", ok: words >= min, note: `${words} từ${words < min ? `, ${LEN_HINT[part]}` : ""}` },
    { name: "Có lý do", ok: reason, note: reason ? "Có dùng because / so..." : "Chưa nêu lý do" },
    { name: "Có ví dụ", ok: example, note: example ? "Có ví dụ hoặc chi tiết cụ thể" : "Chưa có ví dụ cụ thể" },
    { name: "Vốn từ", ok: words > 0 && unique / words > 0.6, note: `${unique} từ khác nhau` },
  ];
  if (part > 1) points.push({ name: "Câu phức, so sánh", ok: complex, note: complex ? "Có dùng although / whereas / which..." : "Chưa có câu phức hay so sánh" });
  if (wpm !== null) points.push({ name: "Tốc độ", ok: wpm >= 90 && wpm <= 170, note: `${wpm} từ/phút${wpm < 90 ? ", hơi chậm" : wpm > 170 ? ", hơi nhanh" : ""}` });
  const suggestions: string[] = [];
  if (words < min) suggestions.push(part === 2 ? "Đi qua đủ 4 gợi ý trên thẻ đề, mỗi gợi ý 2–3 câu, để nói được 1,5–2 phút." : part === 3 ? "Dùng khung: trả lời thẳng → lý do → ví dụ chung → dự đoán (That said, this might change...)." : "Thêm một câu lý do (because...) và một ví dụ (For example, last week...).");
  if (part > 1 && !complex) suggestions.push("Thêm một câu so sánh hoặc nhượng bộ: Whereas in the past..., Although...");
  if (!reason) suggestions.push("Giải thích vì sao: because it helps me..., so I...");
  if (!example) suggestions.push("Thêm chi tiết thật: For example, every Saturday I...");
  const score = points.filter((p) => p.ok).length;
  const check = checkEnglish(transcript);
  if (check.level !== "ok") {
    points.unshift({ name: "Câu tiếng Anh", ok: false, note: check.reason! });
    suggestions.unshift("Nói lại bằng những câu ngắn, đủ chủ ngữ và động từ. Nếu máy nghe nhầm, sửa lại phần chữ trước khi nộp.");
    const low = check.level === "nonsense" ? 1 : 3;
    return { bandLow: low, bandHigh: low + 1, words, wpm, points, suggestions, source: "heuristic" };
  }
  const bandLow = Math.min(part === 1 ? 5.5 : 6.5, 3.5 + score * 0.5);
  return { bandLow, bandHigh: bandLow + 0.5, words, wpm, points, suggestions, source: "heuristic" };
}
