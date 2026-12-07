// Các quy luật học tập dùng trong app (thuần logic, không đụng cơ sở dữ liệu):
// 1. Ôn ngắt quãng (spacing): mỗi bài đã học có lịch ôn riêng, khoảng cách giãn dần khi nhớ tốt.
// 2. Luyện truy xuất (retrieval practice): ôn bằng cách tự làm lại câu hỏi, không đọc lại lý thuyết.
// 3. Xen kẽ (interleaving): trộn câu của nhiều bài, nhiều dạng; không để hai câu liền nhau cùng bài.
// 4. Độ khó vừa sức (desirable difficulty): giữ tỉ lệ đúng khoảng 70–90%; đúng quá nhiều thì tăng câu tự viết, sai nhiều thì giảm.
// 5. Ôn tổng hợp định kỳ (cumulative review): mỗi tuần một bài trộn từ mọi bài đã học, ưu tiên bài yếu.
import type { Exercise } from "../content/types.ts";

export type LessonReviewState = { interval: number; reps: number; lapses: number };

export const MAX_INTERVAL = 120;
export const GOOD = 0.8; // từ 80% trở lên: nhớ tốt
export const WEAK = 0.5; // dưới 50%: coi như quên

/** Lịch ôn của một bài sau một lượt ôn với tỉ lệ đúng `score` (0–1). Lần ôn đầu là 1 ngày sau khi học. */
export function nextLessonReview(s: LessonReviewState, score: number): LessonReviewState & { dueInDays: number } {
  if (score < WEAK) return { interval: 1, reps: 0, lapses: s.lapses + 1, dueInDays: 1 };
  let interval: number;
  if (score >= GOOD) interval = s.reps === 0 ? 3 : s.reps === 1 ? 7 : Math.round(Math.max(s.interval, 1) * 2.2);
  else interval = Math.max(1, Math.round(Math.max(s.interval, 1) * 1.2)); // nhớ lơ mơ: giãn rất ít
  interval = Math.min(MAX_INTERVAL, interval);
  return { interval, reps: score >= GOOD ? s.reps + 1 : s.reps, lapses: s.lapses, dueInDays: interval };
}

export type Level = "easier" | "normal" | "harder";

/** Độ khó cho lượt ôn tới, dựa trên tỉ lệ đúng các lượt gần đây (mới nhất trước). */
export function adaptLevel(recentScores: number[]): Level {
  const xs = recentScores.slice(0, 3);
  if (xs.length === 0) return "normal";
  const avg = xs.reduce((a, b) => a + b, 0) / xs.length;
  if (avg < 0.65) return "easier";
  if (avg > 0.9 && xs.length >= 2) return "harder";
  return "normal";
}

export const LEVEL_LABEL: Record<Level, string> = {
  easier: "Nhẹ hơn: nhiều câu chọn đáp án, ít câu tự viết",
  normal: "Vừa sức",
  harder: "Thử thách: nhiều câu tự điền, tự sắp xếp",
};

export type PoolItem = { lessonId: string; exIndex: number; ex: Exercise; weight: number };
export type Picked = { lessonId: string; exIndex: number };

const isProduction = (ex: Exercise) => ex.kind === "fill" || ex.kind === "order";

/** Trộn ngẫu nhiên có hạt giống để kiểm thử được. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/**
 * Chọn câu cho một lượt ôn:
 * - mỗi bài tối đa `perLesson` câu, bài có trọng số cao (yếu, quá hạn lâu) được chọn trước;
 * - theo độ khó: harder ưu tiên câu tự viết (fill, order), easier ưu tiên câu chọn đáp án;
 * - cuối cùng xếp xen kẽ để hai câu liền nhau khác bài và, nếu được, khác dạng.
 */
export function pickSession(pool: PoolItem[], opts: { size: number; perLesson: number; level: Level; seed: number }): Picked[] {
  const rand = rng(opts.seed);
  const byLesson = new Map<string, PoolItem[]>();
  for (const it of pool) {
    if (!byLesson.has(it.lessonId)) byLesson.set(it.lessonId, []);
    byLesson.get(it.lessonId)!.push(it);
  }
  const lessons = [...byLesson.entries()]
    .map(([id, items]) => ({ id, items, w: Math.max(...items.map((x) => x.weight)) + rand() * 0.01 }))
    .sort((a, b) => b.w - a.w);
  const prefer = (ex: Exercise) =>
    opts.level === "harder" ? (isProduction(ex) ? 2 : 0) : opts.level === "easier" ? (isProduction(ex) ? 0 : 2) : 1;
  const chosen: PoolItem[] = [];
  // vòng 1: mỗi bài một câu, vòng 2: câu thứ hai... để phủ được nhiều bài nhất
  for (let round = 0; round < opts.perLesson && chosen.length < opts.size; round++) {
    for (const l of lessons) {
      if (chosen.length >= opts.size) break;
      const left = l.items.filter((x) => !chosen.includes(x));
      if (left.length === 0) continue;
      // tránh chọn hai câu cùng dạng trong một bài
      const usedKinds = new Set(chosen.filter((x) => x.lessonId === l.id).map((x) => x.ex.kind));
      left.sort((a, b) => (prefer(b.ex) - prefer(a.ex)) + (usedKinds.has(a.ex.kind) ? 1 : 0) - (usedKinds.has(b.ex.kind) ? 1 : 0) + (rand() - 0.5) * 0.5);
      chosen.push(left[0]);
    }
  }
  return interleave(chosen, rand).map((x) => ({ lessonId: x.lessonId, exIndex: x.exIndex }));
}

/** Xếp lại để không có hai câu liền nhau cùng bài; nếu được thì cũng khác dạng câu. */
export function interleave<T extends { lessonId: string; ex: Exercise }>(items: T[], rand = Math.random): T[] {
  const left = [...items].sort(() => rand() - 0.5);
  const out: T[] = [];
  while (left.length) {
    const prev = out[out.length - 1];
    // còn nhiều câu cùng bài nhất thì ưu tiên đặt trước để không bị dồn cuối
    const count = (id: string) => left.filter((x) => x.lessonId === id).length;
    const score = (x: T) =>
      (prev && x.lessonId === prev.lessonId ? -100 : 0) + (prev && x.ex.kind === prev.ex.kind ? -1 : 0) + count(x.lessonId) * 2;
    let best = 0;
    for (let i = 1; i < left.length; i++) if (score(left[i]) > score(left[best])) best = i;
    out.push(left.splice(best, 1)[0]);
  }
  return out;
}

/** Trọng số chọn bài cho ôn tổng hợp: bài điểm thấp, lâu chưa ôn, hay quên được ưu tiên. */
export function weeklyWeight(lastScore: number, daysSince: number, lapses: number) {
  return (1 - Math.min(1, lastScore)) * 2 + Math.min(daysSince, 60) / 30 + lapses * 0.5;
}

/** Nhóm kết quả theo bài: tỉ lệ đúng của từng bài trong một lượt ôn. */
export function scoreByLesson(picked: Picked[], results: boolean[]) {
  const m = new Map<string, { ok: number; n: number }>();
  picked.forEach((p, i) => {
    const r = m.get(p.lessonId) ?? { ok: 0, n: 0 };
    r.n++;
    if (results[i]) r.ok++;
    m.set(p.lessonId, r);
  });
  return [...m.entries()].map(([lessonId, r]) => ({ lessonId, score: r.ok / r.n, ok: r.ok, n: r.n }));
}

export const WEEKLY_EVERY_DAYS = 7;
export const DAILY_SIZE = 10;
export const WEEKLY_SIZE = 15;
