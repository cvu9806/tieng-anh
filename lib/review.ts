import "server-only";
import { all, one, run, db } from "./db";
import { lessonById } from "@/content/lessons";
import type { Exercise } from "@/content/types";
import { addDays, dayOf } from "./dates";
import { gradeAll, type Answer } from "./grade";
import { logDaily, recordActivity, recordMistakes } from "./learning";
import {
  adaptLevel, DAILY_SIZE, nextLessonReview, pickSession, scoreByLesson, WEAK, WEEKLY_EVERY_DAYS, WEEKLY_SIZE, weeklyWeight,
  type Level, type Picked, type PoolItem,
} from "./retrieval";

export type ReviewMode = "daily" | "weekly";
type Row = { lesson_id: string; interval: number; reps: number; lapses: number; due: string; last_score: number | null; last_at: string | null };

/** Học xong một bài: lên lịch ôn lần đầu vào ngày mai (không đổi lịch nếu bài đã có). */
export function scheduleFirstReview(userId: number, lessonId: string) {
  run("INSERT OR IGNORE INTO lesson_reviews (user_id, lesson_id, due) VALUES (?, ?, ?)", userId, lessonId, addDays(dayOf(), 1));
}

/** Bài đã học từ trước khi có tính năng này: đưa vào lịch ôn từ hôm nay. */
export function ensureLessonReviews(userId: number) {
  run(`INSERT OR IGNORE INTO lesson_reviews (user_id, lesson_id, due)
       SELECT user_id, lesson_id, ? FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL`, dayOf(), userId);
}

export function countDueLessons(userId: number) {
  ensureLessonReviews(userId);
  return one<{ n: number }>("SELECT COUNT(*) AS n FROM lesson_reviews WHERE user_id = ? AND due <= ?", userId, dayOf())?.n ?? 0;
}

export function recentScores(userId: number) {
  return all<{ score: number }>("SELECT score FROM review_sessions WHERE user_id = ? ORDER BY id DESC LIMIT 3", userId).map((r) => r.score);
}

export function lastWeekly(userId: number) {
  return one<{ day: string; score: number }>(
    "SELECT substr(created_at, 1, 10) AS day, score FROM review_sessions WHERE user_id = ? AND mode = 'weekly' ORDER BY id DESC LIMIT 1", userId);
}

/** Đến hạn ôn tổng hợp tuần: đã học ít nhất 4 bài và 7 ngày chưa làm. */
export function weeklyDue(userId: number) {
  const n = one<{ n: number }>("SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL", userId)?.n ?? 0;
  if (n < 4) return false;
  const last = lastWeekly(userId);
  return !last || last.day <= addDays(dayOf(), -WEEKLY_EVERY_DAYS);
}

function daysBetween(a: string, b: string) {
  return Math.round((new Date(b + "T00:00:00Z").getTime() - new Date(a + "T00:00:00Z").getTime()) / 86400_000);
}

export type Session = { mode: ReviewMode; level: Level; picked: Picked[]; exercises: Exercise[]; titles: string[]; lessons: number };

export function buildSession(userId: number, mode: ReviewMode, seed = Date.now()): Session {
  ensureLessonReviews(userId);
  const today = dayOf();
  const rows = mode === "daily"
    ? all<Row>("SELECT * FROM lesson_reviews WHERE user_id = ? AND due <= ? ORDER BY due LIMIT 8", userId, today)
    : all<Row>("SELECT * FROM lesson_reviews WHERE user_id = ?", userId);
  const level = adaptLevel(recentScores(userId));
  const pool: PoolItem[] = [];
  for (const r of rows) {
    const l = lessonById(r.lesson_id);
    if (!l) continue;
    const overdue = Math.max(0, daysBetween(r.due, today));
    const since = r.last_at ? daysBetween(r.last_at.slice(0, 10), today) : 30;
    const w = mode === "daily" ? overdue / 7 + (1 - (r.last_score ?? 0.7)) : weeklyWeight(r.last_score ?? 0.7, since, r.lapses);
    l.exercises.forEach((ex, i) => pool.push({ lessonId: l.id, exIndex: i, ex, weight: w }));
  }
  const size = mode === "daily" ? (level === "easier" ? 8 : DAILY_SIZE) : WEEKLY_SIZE;
  const picked = pickSession(pool, { size, perLesson: mode === "daily" ? 2 : 2, level, seed });
  const exercises = picked.map((p) => lessonById(p.lessonId)!.exercises[p.exIndex]);
  const titles = picked.map((p) => lessonById(p.lessonId)!.title);
  return { mode, level, picked, exercises, titles, lessons: new Set(picked.map((p) => p.lessonId)).size };
}

/** Chấm một lượt ôn, cập nhật lịch ôn từng bài, ghi lỗi sai vào Sổ lỗi. */
export function finishSession(userId: number, mode: ReviewMode, level: Level, picked: Picked[], answers: Answer[]) {
  const done = new Set(all<{ lesson_id: string }>(
    "SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL", userId).map((r) => r.lesson_id));
  const valid = picked.slice(0, 30).filter((p) => done.has(p.lessonId) && !!lessonById(p.lessonId)?.exercises[p.exIndex]);
  if (valid.length === 0) throw new Error("Không có câu hợp lệ để chấm");
  const exs = valid.map((p) => lessonById(p.lessonId)!.exercises[p.exIndex]);
  const ans = valid.map((p) => answers[picked.indexOf(p)] ?? null);
  const g = gradeAll(exs, ans);
  const today = dayOf();
  const per = scoreByLesson(valid, g.results);
  const tx = db();
  tx.exec("BEGIN");
  try {
    for (const s of per) {
      const r = one<Row>("SELECT * FROM lesson_reviews WHERE user_id = ? AND lesson_id = ?", userId, s.lessonId);
      const state = r ?? { interval: 0, reps: 0, lapses: 0, due: today };
      // Ôn tuần chỉ đổi lịch khi bài đã đến hạn, hoặc khi làm kém (kéo bài về ôn sớm).
      if (mode === "weekly" && state.due > today && s.score >= WEAK) {
        run("UPDATE lesson_reviews SET last_score = ?, last_at = ? WHERE user_id = ? AND lesson_id = ?", s.score, today, userId, s.lessonId);
        continue;
      }
      const nx = nextLessonReview(state, s.score);
      run(`INSERT INTO lesson_reviews (user_id, lesson_id, interval, reps, lapses, due, last_score, last_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id, lesson_id) DO UPDATE SET interval = excluded.interval, reps = excluded.reps, lapses = excluded.lapses,
             due = excluded.due, last_score = excluded.last_score, last_at = excluded.last_at`,
        userId, s.lessonId, nx.interval, nx.reps, nx.lapses, addDays(today, nx.dueInDays), s.score, today);
    }
    // Câu sai vào Sổ lỗi (đúng chỉ số câu trong bài), câu đúng tính một lần đúng cho lỗi cũ.
    valid.forEach((p, i) => {
      const res: boolean[] = [];
      const a: Answer[] = [];
      res[p.exIndex] = g.results[i];
      a[p.exIndex] = ans[i];
      recordMistakes(userId, `lesson:${p.lessonId}`, lessonById(p.lessonId)!.exercises, a, res);
    });
    run("INSERT INTO review_sessions (user_id, mode, score, n, level, detail) VALUES (?, ?, ?, ?, ?, ?)",
      userId, mode, g.score, valid.length, level, JSON.stringify(per));
    tx.exec("COMMIT");
  } catch (e) {
    tx.exec("ROLLBACK");
    throw e;
  }
  logDaily(userId, mode === "daily" ? "mixed" : "weekly");
  recordActivity(userId, Math.round(5 + g.score * (mode === "weekly" ? 30 : 15)), mode === "weekly" ? 10 : 5);
  const detail = per.map((s) => {
    const r = one<{ due: string }>("SELECT due FROM lesson_reviews WHERE user_id = ? AND lesson_id = ?", userId, s.lessonId);
    return { ...s, title: lessonById(s.lessonId)!.title, nextDays: r ? daysBetween(today, r.due) : 1 };
  }).sort((a, b) => a.score - b.score);
  return { correct: g.correct, total: g.total, score: g.score, detail, nextLevel: adaptLevel(recentScores(userId)) };
}

/** Số liệu trí nhớ cho trang Tiến bộ. */
export function memoryStats(userId: number) {
  ensureLessonReviews(userId);
  const r = one<{ n: number; strong: number; due: number }>(
    `SELECT COUNT(*) AS n, SUM(CASE WHEN interval >= 21 THEN 1 ELSE 0 END) AS strong, SUM(CASE WHEN due <= ? THEN 1 ELSE 0 END) AS due
     FROM lesson_reviews WHERE user_id = ?`, dayOf(), userId) ?? { n: 0, strong: 0, due: 0 };
  const s = one<{ avg: number | null; k: number }>(
    "SELECT AVG(score) AS avg, COUNT(*) AS k FROM review_sessions WHERE user_id = ? AND created_at >= datetime('now', '-30 days')", userId);
  return { lessons: r.n, strong: r.strong ?? 0, due: r.due ?? 0, recall: s?.avg ?? null, sessions: s?.k ?? 0 };
}
