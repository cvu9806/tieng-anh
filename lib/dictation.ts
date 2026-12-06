import type { Lesson } from "../content/types.ts";

export type DictItem = { en: string; vi?: string };

/** Câu dùng để nghe chép: lấy câu ví dụ của bài học (bỏ câu mẫu có ký hiệu, quá ngắn/dài) và câu Nói mẫu. */
export function dictationItems(lessons: Lesson[], stage: number, speaking: string[] = [], n = 10): DictItem[] {
  const fromLessons = lessons
    .filter((l) => l.stage === stage || l.stage === stage - 1)
    .flatMap((l) => l.examples)
    .filter((e) => !/[:→"“]|Bài|Đáp án/.test(e.en))
    .filter((e) => { const k = e.en.trim().split(/\s+/).length; return k >= 4 && k <= 18; });
  const seen = new Set<string>();
  const all: DictItem[] = [];
  for (const x of [...fromLessons, ...speaking.map((en) => ({ en }))]) {
    const key = x.en.toLowerCase();
    if (!seen.has(key)) { seen.add(key); all.push(x); }
  }
  return all.slice(0, Math.max(n, 0) || all.length);
}

/** Nhận xét lỗi nghe chép hay gặp: thiếu âm cuối, mạo từ, số nhiều. */
export function dictationHints(missed: string[]): string[] {
  const hints: string[] = [];
  if (missed.some((w) => /^(a|an|the)$/.test(w))) hints.push("Bạn hay bỏ sót mạo từ a / an / the: chúng đọc rất nhẹ, hãy chờ nghe kỹ trước danh từ.");
  if (missed.some((w) => /(ed|s)$/.test(w) && w.length > 3)) hints.push("Chú ý âm cuối -s, -ed: tiếng Việt không có âm cuối kiểu này nên dễ nghe sót.");
  if (missed.some((w) => /^(is|are|was|were|have|has|had|will|would|can|could)$/.test(w))) hints.push("Trợ động từ (is, have, will...) thường bị nói lướt, như I'll, she's, we've.");
  return hints;
}
