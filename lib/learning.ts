import "server-only";
import { all, one, run, db } from "./db";
import type { User } from "./auth";
import { LESSONS, lessonById, lessonsOfStage } from "@/content/lessons";
import { STAGE_TESTS } from "@/content/stageTests";
import type { Exercise, Lesson } from "@/content/types";
import { addDays, computeStreak, dayOf } from "./dates";
import { schedule, type Grade } from "./srs";
import { answerText, type Answer } from "./grade";
import { dayToFreeze, freezeReward, MAX_FREEZES } from "./freeze";
import { nextMistake } from "./mistakeSrs";
import { earned, type Stats } from "./achievements";
import { topicCardId, type VocabTopic } from "@/content/topics";
import { unlockAll } from "./admin";

// ---------- Hoạt động và chuỗi ngày ----------
export function logDaily(userId: number, kind: string, n = 1) {
  run(`INSERT INTO daily_log (user_id, day, kind, count) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, day, kind) DO UPDATE SET count = count + excluded.count`, userId, dayOf(), kind, n);
}

export function dailyCounts(userId: number, day = dayOf()): Record<string, number> {
  const rows = all<{ kind: string; count: number }>("SELECT kind, count FROM daily_log WHERE user_id = ? AND day = ?", userId, day);
  return Object.fromEntries(rows.map((r) => [r.kind, r.count]));
}

function streakDays(userId: number): string[] {
  return all<{ day: string }>(
    `SELECT day FROM activity WHERE user_id = ? AND xp > 0
     UNION SELECT day FROM freeze_days WHERE user_id = ? ORDER BY day DESC LIMIT 400`, userId, userId).map((r) => r.day);
}

export function recordActivity(userId: number, xp: number, minutes: number) {
  const day = dayOf();
  const before = computeStreak(streakDays(userId), day).streak;
  // Quay lại sau đúng một ngày nghỉ: dùng thẻ đóng băng để giữ chuỗi.
  const fr = one<{ freezes: number }>("SELECT freezes FROM users WHERE id = ?", userId)?.freezes ?? 0;
  const freezeDay = dayToFreeze(new Set(streakDays(userId).slice(0, 5)), day, fr);
  if (freezeDay && !one("SELECT 1 FROM activity WHERE user_id = ? AND day = ? AND xp > 0", userId, day)) {
    run("INSERT OR IGNORE INTO freeze_days (user_id, day) VALUES (?, ?)", userId, freezeDay);
    run("UPDATE users SET freezes = freezes - 1 WHERE id = ?", userId);
  }
  run(
    `INSERT INTO activity (user_id, day, xp, minutes) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, day) DO UPDATE SET xp = xp + excluded.xp, minutes = minutes + excluded.minutes`,
    userId, day, xp, minutes,
  );
  run("UPDATE users SET xp = xp + ? WHERE id = ?", xp, userId);
  const after = computeStreak(streakDays(userId), day).streak;
  if (freezeReward(before, after)) run("UPDATE users SET freezes = MIN(?, freezes + 1) WHERE id = ?", MAX_FREEZES, userId);
  checkAchievements(userId);
}

export function getStreak(userId: number) {
  return computeStreak(streakDays(userId));
}

export function frozenDays(userId: number) {
  return new Set(all<{ day: string }>("SELECT day FROM freeze_days WHERE user_id = ?", userId).map((r) => r.day));
}

export function freezesLeft(userId: number) {
  return one<{ freezes: number }>("SELECT freezes FROM users WHERE id = ?", userId)?.freezes ?? 0;
}

// ---------- Huy hiệu ----------
export function userStats(userId: number): Stats {
  const n = (sql: string) => one<{ n: number }>(sql, userId)?.n ?? 0;
  const c = countCards(userId);
  return {
    lessons: n("SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL"),
    streak: computeStreak(streakDays(userId)).streak,
    cards: c.n, matureCards: c.mature ?? 0,
    mistakesFixed: n("SELECT COUNT(*) AS n FROM mistakes WHERE user_id = ? AND resolved = 1"),
    stageUps: n("SELECT COUNT(*) AS n FROM stage_tests WHERE user_id = ? AND passed = 1"),
    writings: n("SELECT COUNT(*) AS n FROM writings WHERE user_id = ?"),
    speakings: n("SELECT COUNT(*) AS n FROM speakings WHERE user_id = ?"),
    activeDays: n("SELECT COUNT(*) AS n FROM activity WHERE user_id = ? AND xp > 0"),
    outputs: n("SELECT COUNT(*) AS n FROM weekly_outputs WHERE user_id = ?"),
  };
}

export function checkAchievements(userId: number) {
  const stmt = db().prepare("INSERT OR IGNORE INTO achievements (user_id, code) VALUES (?, ?)");
  for (const code of earned(userStats(userId))) stmt.run(userId, code);
}

export function userAchievements(userId: number) {
  return all<{ code: string; earned_at: string; seen: number }>("SELECT code, earned_at, seen FROM achievements WHERE user_id = ?", userId);
}

export function markAchievementsSeen(userId: number) {
  run("UPDATE achievements SET seen = 1 WHERE user_id = ? AND seen = 0", userId);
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
  const frozen = frozenDays(userId);
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(from, i);
    return { day: d, minutes: map.get(d)?.minutes ?? 0, xp: map.get(d)?.xp ?? 0, frozen: frozen.has(d) };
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
  const all = unlockAll(user);
  for (const stage of new Set(LESSONS.map((l) => l.stage))) {
    const ls = lessonsOfStage(stage);
    ls.forEach((l, i) => {
      if (done.has(l.id)) res.set(l.id, "done");
      else if (all || stage < cur) res.set(l.id, "available");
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
  if (passed) logDaily(user.id, "lesson");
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

export function addTopicCards(userId: number, topic: VocabTopic) {
  const today = dayOf();
  const stmt = db().prepare(
    `INSERT OR IGNORE INTO cards (user_id, card_id, front, back, example, due) VALUES (?, ?, ?, ?, ?, ?)`);
  topic.words.forEach((v, i) => stmt.run(userId, topicCardId(topic.id, i), v.en, v.vi, v.ex ?? null, today));
}

/** Mỗi chủ đề: số thẻ đã thêm và số thẻ đã nhớ lâu (khoảng ôn từ 7 ngày). */
export function topicProgress(userId: number): Record<string, { added: number; mature: number }> {
  const rows = all<{ card_id: string; interval: number }>("SELECT card_id, interval FROM cards WHERE user_id = ? AND card_id LIKE 'topic:%'", userId);
  const out: Record<string, { added: number; mature: number }> = {};
  for (const r of rows) {
    const id = r.card_id.slice(6, r.card_id.indexOf("#"));
    const o = (out[id] ??= { added: 0, mature: 0 });
    o.added++;
    if (r.interval >= 7) o.mature++;
  }
  return out;
}

/** Điểm tốt nhất và số lần làm mỗi bài đọc. */
export function readingBest(userId: number): Record<string, { best: number; total: number; tries: number }> {
  const rows = all<{ passage_id: string; best: number; total: number; tries: number }>(
    "SELECT passage_id, MAX(correct) AS best, MAX(total) AS total, COUNT(*) AS tries FROM reading_attempts WHERE user_id = ? GROUP BY passage_id", userId);
  return Object.fromEntries(rows.map((r) => [r.passage_id, { best: r.best, total: r.total, tries: r.tries }]));
}

/** Chi tiết theo dạng câu của các lượt Đọc (mã r...) hoặc Nghe (mã l...), 60 lượt gần nhất. */
export function skillDetails(userId: number, kind: "read" | "listen"): [string, boolean][][] {
  const rows = all<{ detail: string | null }>(
    "SELECT detail FROM reading_attempts WHERE user_id = ? AND passage_id LIKE ? AND detail IS NOT NULL ORDER BY id DESC LIMIT 60",
    userId, kind === "read" ? "r%" : "l%");
  return rows.map((r) => { try { return JSON.parse(r.detail!) as [string, boolean][]; } catch { return []; } });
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
  logDaily(userId, "review");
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
      // Làm lại bài mà câu từng sai nay đúng: tính là một lần đúng trong lịch ôn lỗi.
      const m = one<{ id: number }>("SELECT id FROM mistakes WHERE user_id = ? AND source = ? AND ex_index = ? AND resolved = 0", userId, source, i);
      if (m) applyMistakeResult(userId, m.id, true);
      return;
    }
    run(
      `INSERT INTO mistakes (user_id, source, ex_index, user_answer, due, interval, correct_streak) VALUES (?, ?, ?, ?, ?, 1, 0)
       ON CONFLICT(user_id, source, ex_index) DO UPDATE SET times = times + 1, resolved = 0, user_answer = excluded.user_answer,
         last_at = datetime('now'), due = excluded.due, interval = 1, correct_streak = 0`,
      userId, source, i, answerText(exs[i], answers[i] ?? null), addDays(dayOf(), 1),
    );
  });
}

function applyMistakeResult(userId: number, id: number, correct: boolean) {
  const m = one<{ correct_streak: number; due: string }>("SELECT correct_streak, due FROM mistakes WHERE user_id = ? AND id = ?", userId, id);
  if (!m) return null;
  const today = dayOf();
  // Đúng khi chưa tới hạn: không tính thêm bước, để việc nhớ được kiểm tra cách quãng thật sự.
  if (correct && m.correct_streak > 0 && m.due > today) {
    const left = Math.round((new Date(m.due).getTime() - new Date(today).getTime()) / 86400_000);
    return { correctStreak: m.correct_streak, dueInDays: left, interval: left, resolved: false };
  }
  const nx = nextMistake({ correctStreak: m.correct_streak }, correct);
  run(`UPDATE mistakes SET correct_streak = ?, interval = ?, due = ?, resolved = ?, times = times + ?, last_at = datetime('now')
       WHERE user_id = ? AND id = ?`,
    nx.correctStreak, nx.interval, addDays(dayOf(), nx.dueInDays), nx.resolved ? 1 : 0, correct ? 0 : 1, userId, id);
  return nx;
}

export type Mistake = { id: number; source: string; ex_index: number; user_answer: string; times: number; resolved: number; last_at: string; due: string; correct_streak: number };

/** Lỗi chưa sửa xong: lỗi đến hạn lên trước, rồi tới lỗi sai nhiều lần. */
export function openMistakes(userId: number, limit = 100) {
  return all<Mistake>(
    "SELECT * FROM mistakes WHERE user_id = ? AND resolved = 0 ORDER BY (due <= ?) DESC, times DESC, last_at DESC LIMIT ?",
    userId, dayOf(), limit);
}

export function countDueMistakes(userId: number) {
  return one<{ n: number }>("SELECT COUNT(*) AS n FROM mistakes WHERE user_id = ? AND resolved = 0 AND due <= ?", userId, dayOf())?.n ?? 0;
}

export function resolveMistake(userId: number, id: number, correct: boolean) {
  const nx = applyMistakeResult(userId, id, correct);
  logDaily(userId, "mistake");
  recordActivity(userId, correct ? 3 : 1, 0);
  return nx;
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

/** Tuần hiện tại (thứ Hai đến Chủ nhật): số ngày học và số phút. */
export function weekSummary(userId: number) {
  const today = dayOf();
  const dow = (new Date(today + "T00:00:00Z").getUTCDay() + 6) % 7; // 0 = thứ Hai
  const monday = addDays(today, -dow);
  const r = one<{ days: number; minutes: number }>(
    "SELECT COUNT(*) AS days, COALESCE(SUM(minutes),0) AS minutes FROM activity WHERE user_id = ? AND day >= ? AND xp > 0", userId, monday);
  const writes = one<{ n: number }>("SELECT COALESCE(SUM(count),0) AS n FROM daily_log WHERE user_id = ? AND day >= ? AND kind = 'write'", userId, monday)?.n ?? 0;
  return { days: r?.days ?? 0, minutes: r?.minutes ?? 0, writes, daysLeft: 6 - dow };
}
