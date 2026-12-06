import { normalize } from "./grade.ts";

/** So khớp từng từ của câu mẫu với lời người học (LCS trên từ). */
export function compareSpeech(target: string, said: string) {
  const t = normalize(target).split(" ").filter(Boolean);
  const s = normalize(said).split(" ").filter(Boolean);
  const dp = Array.from({ length: t.length + 1 }, () => new Array(s.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--)
    for (let j = s.length - 1; j >= 0; j--)
      dp[i][j] = t[i] === s[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(t.length).fill(false);
  let i = 0, j = 0;
  while (i < t.length && j < s.length) {
    if (t[i] === s[j]) { hit[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const words = t.map((w, k) => ({ w, ok: hit[k] }));
  return { words, score: t.length ? hit.filter(Boolean).length / t.length : 0 };
}
