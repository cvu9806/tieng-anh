// Chấm Viết sơ bộ theo quy tắc (không dùng AI). Chỉ để gợi ý, không thay thế giám khảo.
const LINKERS = ["and", "but", "because", "so", "then", "however", "although", "therefore", "moreover", "firstly", "finally", "in addition", "for example", "on the other hand", "as a result", "while", "whereas"];

export type WritingFeedback = {
  bandLow: number; bandHigh: number; words: number;
  criteria: { name: string; note: string; ok: boolean }[];
  suggestions: string[];
  source: "heuristic" | "ai";
};

export function gradeWritingHeuristic(text: string, minWords: number): WritingFeedback {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).length : 0;
  const sentences = clean.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const lower = clean.toLowerCase();
  const tokens = lower.match(/[a-z']+/g) ?? [];
  const unique = new Set(tokens).size;
  const ttr = tokens.length ? unique / tokens.length : 0;
  const linkers = LINKERS.filter((l) => new RegExp(`\\b${l}\\b`).test(lower));
  const avgLen = sentences.length ? words / sentences.length : 0;
  const lowercaseI = /(^|\s)i(\s|')/.test(clean);
  const noCapStart = sentences.filter((s) => /^[a-z]/.test(s)).length;

  let score = 3;
  const criteria: WritingFeedback["criteria"] = [];
  const suggestions: string[] = [];

  const lengthOk = words >= minWords;
  criteria.push({ name: "Độ dài", ok: lengthOk, note: `${words} từ (yêu cầu tối thiểu ${minWords})` });
  if (lengthOk) score += 1; else suggestions.push(`Viết thêm để đủ ít nhất ${minWords} từ.`);

  const linkOk = linkers.length >= 3;
  criteria.push({ name: "Liên kết ý", ok: linkOk, note: linkers.length ? `Có dùng: ${linkers.join(", ")}` : "Chưa thấy từ nối" });
  if (linkOk) score += 1; else suggestions.push("Thêm từ nối như because, however, for example để ý văn liền mạch.");

  const vocabOk = ttr >= 0.55 && unique >= 25;
  criteria.push({ name: "Vốn từ", ok: vocabOk, note: `${unique} từ khác nhau` });
  if (vocabOk) score += 1; else suggestions.push("Tránh lặp từ; thử dùng từ đồng nghĩa.");

  const sentOk = avgLen >= 9 && avgLen <= 25;
  criteria.push({ name: "Câu", ok: sentOk, note: `Trung bình ${avgLen.toFixed(1)} từ một câu` });
  if (sentOk) score += 0.5; else suggestions.push(avgLen < 9 ? "Thử nối hai câu ngắn bằng and / because / which." : "Một số câu quá dài; tách bớt cho dễ đọc.");

  const mechOk = !lowercaseI && noCapStart === 0;
  criteria.push({ name: "Viết hoa, dấu câu", ok: mechOk, note: mechOk ? "Ổn" : "Có chỗ quên viết hoa (đầu câu hoặc chữ I)" });
  if (mechOk) score += 0.5; else suggestions.push("Viết hoa chữ I và chữ đầu mỗi câu.");

  // Đề ngắn (chặng đầu) không đủ để ước lượng band cao: chặn trần 5.0.
  const cap = minWords < 150 ? 4.5 : 6;
  const bandLow = Math.max(2, Math.min(cap, score - 1));
  const bandHigh = Math.min(cap + 0.5, bandLow + 1);
  return { bandLow, bandHigh, words, criteria, suggestions, source: "heuristic" };
}
