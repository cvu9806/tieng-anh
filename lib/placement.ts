import type { Exercise, TestItem } from "../content/types.ts";

export const MAX_QUESTIONS = 14;
export const MAX_LEVEL = 7;

export type PlacementStep = { index: number; correct: boolean };

/** Xen kẽ dạng câu: cứ 3 câu có 1 câu tự điền (không đoán mò được) và 1 câu nghe, nếu mức đó còn câu loại này. */
const WANT: (Exercise["kind"] | null)[] = [null, "fill", "listen"];

/** Chọn câu tiếp theo: đúng thì lên một mức, sai thì xuống một mức. */
/** rand: chọn ngẫu nhiên giữa các câu cùng mức (mặc định lấy câu đầu tiên, để kiểm thử ổn định). */
export function nextItem(bank: TestItem[], startLevel: number, history: PlacementStep[], rand?: () => number): number | null {
  if (history.length >= MAX_QUESTIONS) return null;
  let level = startLevel;
  for (const h of history) level = Math.max(0, Math.min(MAX_LEVEL, level + (h.correct ? 1 : -1)));
  const used = new Set(history.map((h) => h.index));
  const want = WANT[history.length % WANT.length];
  // tìm câu chưa dùng ở mức gần nhất
  for (let d = 0; d <= MAX_LEVEL; d++) {
    for (const L of [level + d, level - d]) {
      if (L < 0 || L > MAX_LEVEL) continue;
      const cands = bank.map((it, i) => (it.level === L && !used.has(i) ? i : -1)).filter((i) => i >= 0);
      if (!cands.length) continue;
      const liked = want ? cands.filter((i) => bank[i].kind === want) : [];
      const pool = liked.length ? liked : cands;
      return rand ? pool[Math.floor(rand() * pool.length)] : pool[0];
    }
  }
  return null;
}

// Mô hình xếp chặng: người ở chặng s làm đúng câu mức L với xác suất giảm dần khi L vượt quá s.
// Câu chọn đáp án có thêm phần đoán trúng (1/số lựa chọn), nên đúng một câu khó dạng chọn chỉ là bằng chứng yếu.
const STEEP = 1.8; // độ dốc: càng lớn thì ranh giới giữa hai chặng càng rõ
const SLIP = 0.05; // biết mà vẫn làm sai
const SURE = 0.7; // xếp chặng cao nhất mà ta tin ít nhất chừng này là người học đã với tới

export function chanceCorrect(item: Exercise & { level: number }, stage: number): number {
  const guess = "options" in item ? 1 / item.options.length : 0;
  const know = (1 - SLIP) / (1 + Math.exp(-STEEP * (stage + 0.5 - item.level)));
  return guess + (1 - guess) * know;
}

/** Xác suất người học thuộc từng chặng 0–7, tính từ mọi câu đã trả lời (Bayes, ban đầu coi các chặng ngang nhau). */
export function stagePosterior(bank: TestItem[], history: PlacementStep[]): number[] {
  const logs = Array.from({ length: MAX_LEVEL + 1 }, (_, s) =>
    history.reduce((a, h) => {
      const p = chanceCorrect(bank[h.index], s);
      return a + Math.log(h.correct ? p : 1 - p);
    }, 0));
  const top = Math.max(...logs);
  const w = logs.map((x) => Math.exp(x - top));
  const sum = w.reduce((a, x) => a + x, 0);
  return w.map((x) => x / sum);
}

/**
 * Xếp chặng:
 * - Tính xác suất thuộc từng chặng từ cả câu đúng lẫn câu sai, có trừ phần đoán mò, rồi lấy chặng cao nhất
 *   mà xác suất người học ở chặng đó trở lên đạt ít nhất SURE. Hơi thận trọng: xếp thấp thì còn thi vượt được,
 *   xếp cao quá thì người học nản.
 * - Trần nghe: không xếp cao hơn (mức nghe đúng cao nhất + 1), vì nghe thường yếu nhất.
 */
export function placeStage(bank: TestItem[], history: PlacementStep[]) {
  const post = stagePosterior(bank, history);
  let stage = 0, tail = 0;
  for (let s = MAX_LEVEL; s >= 1; s--) {
    tail += post[s];
    if (tail >= SURE) { stage = s; break; }
  }
  const listened = history.filter((h) => bank[h.index].skill === "listening");
  let listeningCap = MAX_LEVEL;
  if (listened.length) {
    const best = Math.max(-1, ...listened.filter((h) => h.correct).map((h) => bank[h.index].level));
    listeningCap = best + 1;
  }
  const capped = Math.max(0, Math.min(stage, listeningCap));
  const correct = history.filter((h) => h.correct).length;
  return { stage: capped, rawStage: stage, listeningCap, correct, total: history.length };
}
