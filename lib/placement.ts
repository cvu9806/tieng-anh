import type { TestItem } from "../content/types.ts";

export const MAX_QUESTIONS = 14;
export const MAX_LEVEL = 7;

export type PlacementStep = { index: number; correct: boolean };

/** Chọn câu tiếp theo: đúng thì lên một mức, sai thì xuống một mức. */
/** rand: chọn ngẫu nhiên giữa các câu cùng mức (mặc định lấy câu đầu tiên, để kiểm thử ổn định). */
export function nextItem(bank: TestItem[], startLevel: number, history: PlacementStep[], rand?: () => number): number | null {
  if (history.length >= MAX_QUESTIONS) return null;
  let level = startLevel;
  for (const h of history) level = Math.max(0, Math.min(MAX_LEVEL, level + (h.correct ? 1 : -1)));
  const used = new Set(history.map((h) => h.index));
  // tìm câu chưa dùng ở mức gần nhất
  for (let d = 0; d <= MAX_LEVEL; d++) {
    for (const L of [level + d, level - d]) {
      if (L < 0 || L > MAX_LEVEL) continue;
      const cands = bank.map((it, i) => (it.level === L && !used.has(i) ? i : -1)).filter((i) => i >= 0);
      if (cands.length) return rand ? cands[Math.floor(rand() * cands.length)] : cands[0];
    }
  }
  return null;
}

/**
 * Xếp chặng:
 * - Mức đạt = mức L cao nhất mà người học làm đúng ít nhất 2 câu ở mức ≥ L.
 * - Trần nghe: không xếp cao hơn (mức nghe đúng cao nhất + 1), vì nghe thường yếu nhất.
 */
export function placeStage(bank: TestItem[], history: PlacementStep[]) {
  let stage = 0;
  for (let L = MAX_LEVEL; L >= 1; L--) {
    const n = history.filter((h) => h.correct && bank[h.index].level >= L).length;
    if (n >= 2) { stage = L; break; }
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
