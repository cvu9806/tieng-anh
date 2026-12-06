// Lịch ôn lỗi sai: sai → ôn lại ngày mai; đúng lần 1 → 3 ngày sau; đúng lần 2 (cách quãng) → coi như đã sửa xong.
export const MISTAKE_STEPS = [3];
export const MISTAKE_NEEDED = 2;

export function nextMistake(s: { correctStreak: number }, correct: boolean) {
  if (!correct) return { correctStreak: 0, dueInDays: 1, interval: 1, resolved: false };
  const streak = s.correctStreak + 1;
  if (streak >= MISTAKE_NEEDED) return { correctStreak: streak, dueInDays: 0, interval: 0, resolved: true };
  const interval = MISTAKE_STEPS[streak - 1] ?? 7;
  return { correctStreak: streak, dueInDays: interval, interval, resolved: false };
}
