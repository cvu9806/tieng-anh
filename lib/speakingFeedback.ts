// Nhận xét sơ bộ cho câu trả lời Speaking Part 1 (không dùng AI): độ dài, lý do, ví dụ, từ lặp.
export type SpeakingFeedback = {
  bandLow: number; bandHigh: number; words: number; wpm: number | null;
  points: { name: string; ok: boolean; note: string }[];
  suggestions: string[]; better?: string; source: "heuristic" | "ai";
};

export function speakingHeuristic(transcript: string, seconds: number | null): SpeakingFeedback {
  const t = transcript.trim().toLowerCase();
  const tokens = t.match(/[a-z']+/g) ?? [];
  const words = tokens.length;
  const wpm = seconds && seconds > 3 ? Math.round((words / seconds) * 60) : null;
  const reason = /\b(because|since|so|as|that's why)\b/.test(t);
  const example = /\b(for example|for instance|like|last (week|month|year|weekend)|yesterday|usually|every)\b/.test(t);
  const unique = new Set(tokens).size;
  const points: SpeakingFeedback["points"] = [
    { name: "Độ dài", ok: words >= 25, note: `${words} từ${words < 25 ? ", nên nói 2–3 câu (khoảng 25–50 từ)" : ""}` },
    { name: "Có lý do", ok: reason, note: reason ? "Có dùng because / so..." : "Chưa nêu lý do" },
    { name: "Có ví dụ", ok: example, note: example ? "Có ví dụ hoặc chi tiết cụ thể" : "Chưa có ví dụ cụ thể" },
    { name: "Vốn từ", ok: words > 0 && unique / words > 0.6, note: `${unique} từ khác nhau` },
  ];
  if (wpm !== null) points.push({ name: "Tốc độ", ok: wpm >= 90 && wpm <= 170, note: `${wpm} từ/phút${wpm < 90 ? ", hơi chậm" : wpm > 170 ? ", hơi nhanh" : ""}` });
  const suggestions: string[] = [];
  if (words < 25) suggestions.push("Thêm một câu lý do (because...) và một ví dụ (For example, last week...).");
  if (!reason) suggestions.push("Giải thích vì sao: because it helps me..., so I...");
  if (!example) suggestions.push("Thêm chi tiết thật: For example, every Saturday I...");
  const score = points.filter((p) => p.ok).length;
  const bandLow = Math.min(5.5, 3.5 + score * 0.5);
  return { bandLow, bandHigh: bandLow + 0.5, words, wpm, points, suggestions, source: "heuristic" };
}
