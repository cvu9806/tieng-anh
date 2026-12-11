// Bài nộp tuần: mỗi tuần người học nộp một đoạn Nói hoặc Viết hoàn chỉnh. Thuần logic, không đụng cơ sở dữ liệu.
import { SPEAKING_QUESTIONS, WRITING, type SpeakingQuestion, type WritingPrompt } from "../content/practice.ts";
import { MIN_WORDS } from "./speakingFeedback.ts";
import { addDays } from "./dates.ts";
import { normalize } from "./grade.ts";

export type OutputKind = "write" | "speak";

/** Số thứ tự tuần (tính từ thứ Hai 05/01/1970) để xoay vòng đề. */
export function weekNumber(monday: string) {
  return Math.round((Date.parse(monday + "T00:00:00Z") - Date.parse("1970-01-05T00:00:00Z")) / (7 * 86400_000));
}

/** Phần thi Nói hợp chặng: chặng thấp trả lời câu hỏi về bản thân, chặng cao nói theo thẻ đề hoặc thảo luận. */
export function speakingPart(stage: number, week: number): 1 | 2 | 3 {
  if (stage <= 2) return 1;
  if (stage <= 4) return 2;
  return week % 2 === 0 ? 2 : 3;
}

function rotate<T extends { id: string }>(list: T[], used: Set<string>, n: number): T | undefined {
  if (list.length === 0) return undefined;
  const fresh = list.filter((x) => !used.has(x.id));
  const pool = fresh.length ? fresh : list;
  return pool[((n % pool.length) + pool.length) % pool.length];
}

export type Brief = { week: string; write: WritingPrompt; speak: SpeakingQuestion; suggested: OutputKind; speakMinWords: number };

/**
 * Đề của tuần, cố định trong cả tuần: một đề Viết đúng chặng (chưa làm ở các tuần trước) và một câu hỏi Nói.
 * Gợi ý xen kẽ Viết và Nói theo tuần để cả hai kỹ năng đều có sản phẩm.
 */
export function pickBrief(stage: number, monday: string, usedPromptIds: string[] = [],
  writing: WritingPrompt[] = WRITING, speaking: SpeakingQuestion[] = SPEAKING_QUESTIONS): Brief {
  const n = weekNumber(monday);
  const used = new Set(usedPromptIds);
  let wl = writing.filter((w) => w.stage === stage);
  if (wl.length === 0) {
    const lower = writing.filter((w) => w.stage < stage).map((w) => w.stage);
    const best = lower.length ? Math.max(...lower) : Math.min(...writing.map((w) => w.stage));
    wl = writing.filter((w) => w.stage === best);
  }
  const part = speakingPart(stage, n);
  const write = rotate(wl, used, n)!;
  const speak = rotate(speaking.filter((q) => q.part === part), used, n)!;
  return { week: monday, write, speak, suggested: n % 2 === 0 ? "write" : "speak", speakMinWords: MIN_WORDS[part] };
}

/** Hạn nộp là hết Chủ nhật; trả về số ngày còn lại tính cả hôm nay (thứ Hai: 7, Chủ nhật: 1). */
export function daysLeftInWeek(today: string, monday: string) {
  const sunday = addDays(monday, 6);
  return Math.max(0, Math.round((Date.parse(sunday + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86400_000) + 1);
}

/** Số tuần liên tiếp có bài nộp, tính tới tuần này (hoặc tuần trước nếu tuần này chưa nộp, vì vẫn còn hạn). */
export function weekStreak(weeks: string[], monday: string) {
  const set = new Set(weeks);
  let cur = set.has(monday) ? monday : addDays(monday, -7);
  let n = 0;
  while (set.has(cur)) { n++; cur = addDays(cur, -7); }
  return n;
}

/** Cụm từ của tuần mà bài nộp đã dùng được (không phân biệt hoa thường, bỏ dấu câu; cho phép đổi dạng động từ đầu cụm từ 3 chữ). */
export function phrasesUsed(text: string, phrases: string[]) {
  const t = ` ${normalize(text)} `;
  return phrases.filter((p) => {
    const segs = p.replace(/\(.*?\)/g, " ").split(/\b(?:someone|something|somebody|sb|sth)\b|\.\.\.|…/i)
      .map((x) => normalize(x)).filter(Boolean);
    if (segs.length === 0) return false;
    if (segs.length > 1) {
      // cụm có chỗ trống (keep someone updated): các phần phải xuất hiện theo thứ tự
      let from = 0;
      for (const sg of segs) { const i = t.indexOf(` ${sg} `, from); if (i < 0) return false; from = i + sg.length; }
      return true;
    }
    const core = segs[0];
    if (t.includes(` ${core} `)) return true;
    // cho phép chia động từ đầu cụm: "make a decision" khớp "made a decision"
    const ws = core.split(" ");
    return ws.length >= 3 && t.includes(` ${ws.slice(1).join(" ")} `);
  });
}

/** Chọn tối đa `n` cụm từ để gợi ý dùng trong bài: ưu tiên cụm nhiều chữ (học theo cụm), không trùng. */
export function pickPhrases(vocab: string[], n = 5) {
  const seen = new Set<string>();
  const list = vocab.map((v) => v.trim()).filter((v) => {
    const k = v.toLowerCase();
    const core = v.replace(/\(.*?\)/g, "").trim();
    const words = core.split(/\s+/).length;
    // bỏ câu dài và từ quá ngắn (at, a...) vì dễ "khớp" mà không thật sự dùng
    if (!core || words > 5 || (words === 1 && core.length < 5) || seen.has(k) || /[^\x00-\x7F’‘]/.test(v)) return false;
    seen.add(k);
    return true;
  });
  const len = (x: string) => x.split(/\s+/).length;
  return list.sort((a, b) => Number(len(b) >= 2 && len(b) <= 4) - Number(len(a) >= 2 && len(a) <= 4)).slice(0, n);
}

/** Tóm tắt tiến bộ: so bài đầu tiên với bài gần nhất cùng loại. */
export function progressNote(items: { kind: OutputKind; band: number | null; words: number }[]) {
  const out: { kind: OutputKind; firstBand: number; lastBand: number; firstWords: number; lastWords: number; count: number }[] = [];
  for (const kind of ["write", "speak"] as const) {
    const xs = items.filter((x) => x.kind === kind && x.band != null);
    if (xs.length < 2) continue;
    const first = xs[xs.length - 1], last = xs[0]; // danh sách mới nhất trước
    out.push({ kind, firstBand: first.band!, lastBand: last.band!, firstWords: first.words, lastWords: last.words, count: xs.length });
  }
  return out;
}
