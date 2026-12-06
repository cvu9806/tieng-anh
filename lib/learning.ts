import "server-only";
import { all, one, run, db } from "./db";
import type { User } from "./auth";
import { LESSONS, lessonById, lessonsOfStage } from "@/content/lessons";
import { STAGE_TESTS } from "@/content/stageTests";
import type { Exercise, Lesson } from "@/content/types";
import { addDays, computeStreak, dayOf } from "./dates";
import { schedule, type Grade } from "./srs";
import { answerText, type Answer } from "./grade";

// ---------- Hoạt động và chuỗi ngày ----------
export function recordActivity(userId: number, xp: number, minutes: number) {
  const day = dayOf();
  run(
    `INSERT INTO activity (user_id, day, xp, minutes) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, day) DO UPDATE SET xp = xp + excluded.xp, minutes = minutes + excluded.minutes`,
    userId, day, xp, minutes,
  );
  run("UPDATE users SET xp = xp + ? WHERE id = ?", xp, userId);
}

export function getStreak(userId: number) {
  const days = all<{ day: string }>("SELECT day FROM activity WHERE user_id = ? AND xp > 0 ORDER BY day DESC LIMIT 400", userId).map((r) => r.day);
  return computeStreak(days);
}

export function todayActivity(userId: number) {
  return one<{ xp: number; minutes: number }>("SELECT xp, minutes FROM activity WHERE user_id = ? AND day = ?", userId, dayOf()) ?? { xp: 0, minutes: 0 };
}

export function lastDays(userId: number, n = 7) {
  const today = dayOf();
  const from = addDays(today, -(n - 1));
  const rows = all<{ day: string; minutes: number; xp: number }>(
    "SELECT day, minutes, xp FROM activity WHERE user_id = ? AND day >= ? ORDER BY day", userId, from);
  const map = new Map(rows.map((r) => [r.day, r]));
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(from, i);
    return { day: d, minutes: map.get(d)?.minutes ?? 0, xp: map.get(d)?.xp ?? 0 };
  });
}

// ---------- Bài học và mở khóa ----------
export type LessonStatus = "done" | "available" | "locked";

export function doneLessons(userId: number): Map<string, { best_score: number }> {
  const rows = all<{ lesson_id: string; best_score: number }>(
    "SELECT lesson_id, best_score FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL", userId);
  return new Map(rows.map((r) => [r.lesson_id, r]));
}

export function lessonStatuses(user: User): Map<string, LessonStatus> {
  const done = doneLessons(user.id);
  const res = new Map<string, LessonStatus>();
  const cur = user.stage ?? 0;
  for (const stage of new Set(LESSONS.map((l) => l.stage))) {
    const ls = lessonsOfStage(stage);
    ls.forEach((l, i) => {
      if (done.has(l.id)) res.set(l.id, "done");
      else if (stage < cur) res.set(l.id, "available");
      else if (stage > cur) res.set(l.id, "locked");
      else res.set(l.id, i === 0 || done.has(ls[i - 1].id) ? "available" : "locked");
    });
  }
  return res;
}

export function nextLesson(user: User): Lesson | null {
  const st = lessonStatuses(user);
  return lessonsOfStage(user.stage ?? 0).find((l) => st.get(l.id) === "available") ?? null;
}

export function stageComplete(user: User, stage: number) {
  const done = doneLessons(user.id);
  const ls = lessonsOfStage(stage);
  return ls.length > 0 && ls.every((l) => done.has(l.id));
}

export const LESSON_PASS = 0.6;

export function completeLesson(user: User, lesson: Lesson, score: number) {
  const passed = score >= LESSON_PASS;
  run(
    `INSERT INTO lesson_progress (user_id, lesson_id, best_score, attempts, completed_at) VALUES (?, ?, ?, 1, ?)
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET best_score = MAX(best_score, excluded.best_score), attempts = attempts + 1,
       completed_at = COALESCE(completed_at, excluded.completed_at)`,
    user.id, lesson.id, score, passed ? new Date().toISOString() : null,
  );
  const xp = Math.round(10 + score * 20);
  recordActivity(user.id, xp, lesson.minutes);
  if (passed) addLessonCards(user.id, lesson);
  return { passed, xp };
}

// ---------- Thẻ ôn tập ----------
export function addLessonCards(userId: number, lesson: Lesson) {
  const today = dayOf();
  const stmt = db().prepare(
    `INSERT OR IGNORE INTO cards (user_id, card_id, front, back, example, due) VALUES (?, ?, ?, ?, ?, ?)`);
  lesson.vocab.forEach((v, i) => stmt.run(userId, `${lesson.id}#${i}`, v.en, v.vi, v.ex ?? null, today));
}

export type Card = { card_id: string; front: string; back: string; example: string | null; ease: number; interval: number; reps: number; lapses: number; due: string };

export function dueCards(userId: number, limit = 20) {
  return all<Card>("SELECT * FROM cards WHERE user_id = ? AND due <= ? ORDER BY due, reps LIMIT ?", userId, dayOf(), limit);
}

export function countDue(userId: number) {
  return one<{ n: number }>("SELECT COUNT(*) AS n FROM cards WHERE user_id = ? AND due <= ?", userId, dayOf())?.n ?? 0;
}

export function countCards(userId: number) {
  return one<{ n: number; mature: number }>(
    "SELECT COUNT(*) AS n, SUM(CASE WHEN interval >= 7 THEN 1 ELSE 0 END) AS mature FROM cards WHERE user_id = ?", userId) ?? { n: 0, mature: 0 };
}

export function reviewCard(userId: number, cardId: string, grade: Grade) {
  const c = one<Card>("SELECT * FROM cards WHERE user_id = ? AND card_id = ?", userId, cardId);
  if (!c) return;
  const next = schedule(c, grade);
  run("UPDATE cards SET ease = ?, interval = ?, reps = ?, lapses = ?, due = ? WHERE user_id = ? AND card_id = ?",
    next.ease, next.interval, next.reps, next.lapses, addDays(dayOf(), next.dueInDays), userId, cardId);
  recordActivity(userId, 2, 0);
}

// ---------- Sổ lỗi ----------
export function exercisesOf(source: string): Exercise[] {
  const [kind, id] = source.split(":");
  if (kind === "lesson") return lessonById(id)?.exercises ?? [];
  if (kind === "test") return STAGE_TESTS[Number(id)] ?? [];
  return [];
}

export function sourceTitle(source: string) {
  const [kind, id] = source.split(":");
  if (kind === "lesson") return lessonById(id)?.title ?? id;
  if (kind === "test") return `Kiểm tra cuối chặng ${id}`;
  return source;
}

export function recordMistakes(userId: number, source: string, exs: Exercise[], answers: Answer[], results: boolean[]) {
  results.forEach((ok, i) => {
    if (ok) {
      run("UPDATE mistakes SET resolved = 1 WHERE user_id = ? AND source = ? AND ex_index = ?", userId, source, i);
      return;
    }
    run(
      `INSERT INTO mistakes (user_id, source, ex_index, user_answer) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, source, ex_index) DO UPDATE SET times = times + 1, resolved = 0, user_answer = excluded.user_answer, last_at = datetime('now')`,
      userId, source, i, answerText(exs[i], answers[i] ?? null),
    );
  });
}

export type Mistake = { id: number; source: string; ex_index: number; user_answer: string; times: number; resolved: number; last_at: string };

export function openMistakes(userId: number, limit = 100) {
  return all<Mistake>("SELECT * FROM mistakes WHERE user_id = ? AND resolved = 0 ORDER BY times DESC, last_at DESC LIMIT ?", userId, limit);
}

export function resolveMistake(userId: number, id: number, correct: boolean) {
  if (correct) run("UPDATE mistakes SET resolved = 1 WHERE user_id = ? AND id = ?", userId, id);
  else run("UPDATE mistakes SET times = times + 1, last_at = datetime('now') WHERE user_id = ? AND id = ?", userId, id);
  recordActivity(userId, correct ? 3 : 1, 0);
}

// ---------- Thống kê ----------
export function skillAccuracy(userId: number) {
  const done = all<{ lesson_id: string; best_score: number }>("SELECT lesson_id, best_score FROM lesson_progress WHERE user_id = ?", userId);
  const by: Record<string, { sum: number; n: number }> = {};
  for (const r of done) {
    const l = lessonById(r.lesson_id);
    if (!l) continue;
    by[l.skill] ??= { sum: 0, n: 0 };
    by[l.skill].sum += r.best_score;
    by[l.skill].n++;
  }
  return Object.entries(by).map(([skill, v]) => ({ skill, acc: v.sum / v.n }));
}

export function totals(userId: number) {
  return one<{ minutes: number; days: number }>(
    "SELECT COALESCE(SUM(minutes),0) AS minutes, COUNT(*) AS days FROM activity WHERE user_id = ? AND xp > 0", userId) ?? { minutes: 0, days: 0 };
}
