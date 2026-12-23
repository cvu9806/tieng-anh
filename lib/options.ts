import { rng } from "./retrieval.ts";

/** Chuỗi → số hạt giống 32 bit (FNV-1a). */
export function seedOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

/** Xáo trộn ổn định theo hạt giống: cùng chuỗi thì cùng thứ tự, để server và trình duyệt hiển thị giống nhau. */
export function seededShuffle<T>(arr: T[], seed: string): T[] {
  const rand = rng(seedOf(seed));
  rand(); // bỏ số đầu cho hạt giống gần nhau tách hẳn ra
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Bộ lựa chọn có thứ tự quy ước: True/False/Not Given, Yes/No/Not Given, chữ cái đoạn văn, tiêu đề đánh số.
const isFixed = (options: string[]) =>
  options.some((o) => /^not given$/i.test(o)) || options.every((o) => /^([A-H]|[ivx]+)$/.test(o) || /^([A-H]|[ivx]+)\.\s/.test(o));
// Lựa chọn kiểu "Cả hai" luôn đứng cuối, đứng giữa thì đọc rất kỳ.
const isTail = (o: string) => /^(cả hai|cả ba|không ai|không rõ|both|neither)(\s|$)/i.test(o);

/**
 * Thứ tự hiển thị các lựa chọn của một câu: mảng chỉ số gốc. Chỉ đổi cách hiển thị; đáp án gửi lên và lưu lại
 * vẫn là chỉ số gốc, nên chấm bài, Sổ lỗi và dữ liệu cũ không phải đổi.
 * salt: đổi theo từng lượt làm, để làm lại không nhớ theo vị trí.
 */
export function optionOrder(q: { prompt: string; options: string[] }, salt = ""): number[] {
  const idx = q.options.map((_, i) => i);
  if (isFixed(q.options)) return idx;
  const tail = idx.filter((i) => isTail(q.options[i]));
  return [...seededShuffle(idx.filter((i) => !tail.includes(i)), `${salt}|${q.prompt}|${q.options.join("|")}`), ...tail];
}

/** Hạt giống mới cho một lượt làm. Chỉ gọi ở trình duyệt, sau một thao tác bấm (không gọi khi server đang dựng trang). */
export const newSalt = () => Math.random().toString(36).slice(2, 10);
