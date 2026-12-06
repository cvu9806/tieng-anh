// Ôn tập ngắt quãng kiểu SM-2 rút gọn.
export type CardState = { ease: number; interval: number; reps: number; lapses: number };
export type Grade = "again" | "hard" | "good" | "easy";

export function schedule(c: CardState, g: Grade): CardState & { dueInDays: number } {
  let { ease, interval, reps, lapses } = c;
  if (g === "again") {
    return { ease: Math.max(1.3, ease - 0.2), interval: 0, reps: 0, lapses: lapses + 1, dueInDays: 0 };
  }
  if (g === "hard") ease = Math.max(1.3, ease - 0.15);
  if (g === "easy") ease = ease + 0.15;
  if (reps === 0) interval = g === "easy" ? 3 : 1;
  else if (reps === 1) interval = g === "hard" ? 2 : g === "easy" ? 6 : 4;
  else interval = Math.round(interval * (g === "hard" ? 1.2 : g === "easy" ? ease * 1.3 : ease));
  interval = Math.max(1, interval);
  return { ease, interval, reps: reps + 1, lapses, dueInDays: interval };
}
