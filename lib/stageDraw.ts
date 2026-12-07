import type { Exercise } from "../content/types.ts";
import { rng } from "./retrieval.ts";

/**
 * Bốc đề kiểm tra cuối chặng từ ngân hàng câu: mỗi lần thi một đề khác, để thi lại không học thuộc đáp án.
 * Giữ cân bằng: ít nhất 3 câu nghe (nếu có), ít nhất 1 câu sắp xếp, phần còn lại ngẫu nhiên; trả về chỉ số câu trong ngân hàng.
 */
export function drawStageTest(bank: Exercise[], size: number, seed: number): number[] {
  if (bank.length <= size) return bank.map((_, i) => i);
  const rand = rng(seed);
  const shuffle = <T,>(xs: T[]) => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const idx = bank.map((_, i) => i);
  const of = (k: Exercise["kind"]) => shuffle(idx.filter((i) => bank[i].kind === k));
  const picked = new Set<number>([...of("listen").slice(0, 3), ...of("order").slice(0, 1)]);
  for (const i of shuffle(idx)) { if (picked.size >= size) break; picked.add(i); }
  // xếp: câu đọc/ngữ pháp trước, câu nghe sau cùng, như thứ tự quen thuộc của bài thi
  const out = shuffle([...picked]);
  return [...out.filter((i) => bank[i].kind !== "listen"), ...out.filter((i) => bank[i].kind === "listen")];
}

/** Kiểm tra danh sách chỉ số câu do trình duyệt gửi lên. */
export function validDraw(bank: Exercise[], indices: unknown, size: number): indices is number[] {
  if (!Array.isArray(indices)) return false;
  const want = Math.min(size, bank.length);
  if (indices.length !== want) return false;
  const seen = new Set<number>();
  for (const i of indices) {
    if (!Number.isInteger(i) || i < 0 || i >= bank.length || seen.has(i)) return false;
    seen.add(i);
  }
  return true;
}
