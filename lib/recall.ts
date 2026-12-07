import { normalize } from "./grade.ts";

/** Khoảng cách sửa chữ (Levenshtein), dùng để chấp nhận lỗi gõ nhỏ. */
function dist(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export function recallMatch(typed: string, target: string): "right" | "close" | "wrong" {
  const t = normalize(typed), g = normalize(target), g2 = normalize(target.replace(/\(.*?\)/g, ""));
  if (!t) return "wrong";
  if (t === g || t === g2) return "right";
  return Math.min(dist(t, g), dist(t, g2)) <= (g2.length >= 5 ? 1 : 0) ? "close" : "wrong";
}
