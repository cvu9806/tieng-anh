import "server-only";
import { all, one, run } from "./db";
import { LESSONS, lessonById } from "@/content/lessons";
import { STAGE_TESTS } from "@/content/stageTests";
import type { Exercise, Skill } from "@/content/types";
import { mondayOf } from "./dates";
import { gradeAll, type Answer } from "./grade";
import { logDaily, recordActivity, recordMistakes } from "./learning";
import {
  buildDrill, DRILL_MIN_MISTAKES, exerciseTypes, mistakeType, rankTypes, scoreByType, seedOf,
  type DrillCandidate, type DrillPick, type ErrorType, type TypedMistake,
} from "./errorTypes";

// Sổ lỗi cá nhân: gom lỗi theo loại và tạo bài luyện lỗi mỗi tuần.
export const WINDOW_DAYS = 28;

type Row = { id: number; source: string; ex_index: number; user_answer: string | null; times: number; resolved: number; last_at: string };

/** Một câu theo mã "lesson:<id>#<i>" hoặc "test:<chặng>#<i>". */
export function exerciseByKey(key: string): { ex: Exercise; source: string; index: number; skill?: Skill } | null {
  const [source, idx] = key.split("#");
  const i = Number(idx);
  if (!source || !Number.isInteger(i) || i < 0) return null;
  const [kind, id] = source.split(":");
  if (kind === "lesson") {
    const l = lessonById(id);
    return l?.exercises[i] ? { ex: l.exercises[i], source, index: i, skill: l.skill } : null;
  }
  if (kind === "test") {
    const t = STAGE_TESTS[Number(id)]?.[i];
    return t ? { ex: t, source, index: i, skill: (t as Exercise & { skill?: Skill }).skill } : null;
  }
  return null;
}

/** Lỗi trong 4 tuần gần đây và mọi lỗi chưa sửa, kèm loại lỗi. */
export function typedMistakes(userId: number): (TypedMistake & { id: number; userAnswer: string | null })[] {
  const rows = all<Row>(
    `SELECT id, source, ex_index, user_answer, times, resolved, last_at FROM mistakes
     WHERE user_id = ? AND (resolved = 0 OR last_at >= datetime('now', ?))`, userId, `-${WINDOW_DAYS} days`);
  const out: (TypedMistake & { id: number; userAnswer: string | null })[] = [];
  for (const r of rows) {
    const key = `${r.source}#${r.ex_index}`;
    const e = exerciseByKey(key);
    if (!e) continue;
    out.push({ id: r.id, key, type: mistakeType(e.ex, r.user_answer, e.skill), times: r.times, open: !r.resolved, userAnswer: r.user_answer });
  }
  return out;
}

export function errorSummary(userId: number) {
  return rankTypes(typedMistakes(userId));
}

/** Loại lỗi của từng lỗi đang mở, theo id trong bảng mistakes (để gắn nhãn trên trang Sổ lỗi). */
export function mistakeTypesById(userId: number): Map<number, ErrorType> {
  return new Map(typedMistakes(userId).map((m) => [m.id, m.type]));
}

// Loại lỗi mà từng câu trong các bài học luyện được (tính một lần, nội dung không đổi khi chạy).
let candidateCache: DrillCandidate[] | null = null;
function allCandidates() {
  if (!candidateCache) {
    candidateCache = LESSONS.flatMap((l) => l.exercises.map((ex, i) =>
      ({ key: `lesson:${l.id}#${i}`, lessonId: l.id, ex, types: exerciseTypes(ex, l.skill) })));
  }
  return candidateCache;
}

function doneLessonIds(userId: number) {
  return new Set(all<{ lesson_id: string }>(
    "SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL", userId).map((r) => r.lesson_id));
}

export type Drill = { week: string; picks: DrillPick[]; exercises: Exercise[]; titles: string[] };

/** Bài luyện lỗi của tuần này. Cố định trong tuần (cùng hạt giống), đổi khi Sổ lỗi đổi. */
export function weeklyDrill(userId: number, seedExtra = ""): Drill | null {
  const ms = typedMistakes(userId);
  if (ms.length < DRILL_MIN_MISTAKES) return null;
  const done = doneLessonIds(userId);
  const cands = allCandidates().filter((c) => done.has(c.lessonId));
  const week = mondayOf();
  const picks = buildDrill(ms, cands, seedOf(`${userId}:${week}${seedExtra}`));
  if (picks.length === 0) return null;
  const items = picks.map((p) => exerciseByKey(p.key)!);
  return {
    week, picks,
    exercises: items.map((x) => x.ex),
    titles: items.map((x) => (x.source.startsWith("lesson:") ? lessonById(x.source.slice(7))?.title ?? "" : `Kiểm tra cuối chặng ${x.source.slice(5)}`)),
  };
}

export type DrillResult = { correct: number; total: number; score: number; byType: { type: ErrorType; ok: number; n: number; before: { ok: number; n: number } | null }[] };

/** Lượt luyện lỗi gần nhất trước tuần này, theo loại (để so tiến bộ). */
function previousByType(userId: number, week: string): Map<ErrorType, { ok: number; n: number }> {
  const r = one<{ detail: string }>(
    "SELECT detail FROM review_sessions WHERE user_id = ? AND mode = 'errors' AND date(created_at, '+7 hours') < ? ORDER BY id DESC LIMIT 1", userId, week);
  if (!r) return new Map();
  try {
    const d = JSON.parse(r.detail) as { type: ErrorType; ok: number; n: number }[];
    return new Map(d.map((x) => [x.type, { ok: x.ok, n: x.n }]));
  } catch { return new Map(); }
}

/** Chấm bài luyện lỗi: câu sai vào lại Sổ lỗi, câu đúng tính một lần đúng cho lỗi cũ (theo lịch 1-3-7). */
export function finishDrill(userId: number, picks: DrillPick[], answers: Answer[]): DrillResult {
  const done = doneLessonIds(userId);
  const own = new Set(all<{ k: string }>("SELECT source || '#' || ex_index AS k FROM mistakes WHERE user_id = ?", userId).map((r) => r.k));
  const valid = picks.slice(0, 20).map((p, i) => ({ p, a: answers[i] ?? null, e: exerciseByKey(String(p.key)) }))
    .filter((x) => x.e && (own.has(x.p.key) || (x.e.source.startsWith("lesson:") && done.has(x.e.source.slice(7)))));
  if (valid.length === 0) throw new Error("Không có câu hợp lệ để chấm");
  const g = gradeAll(valid.map((x) => x.e!.ex), valid.map((x) => x.a));
  valid.forEach((x, i) => {
    const res: boolean[] = [], a: Answer[] = [];
    res[x.e!.index] = g.results[i];
    a[x.e!.index] = x.a;
    const exs = x.e!.source.startsWith("lesson:") ? lessonById(x.e!.source.slice(7))!.exercises : STAGE_TESTS[Number(x.e!.source.slice(5))];
    recordMistakes(userId, x.e!.source, exs, a, res);
  });
  const types = valid.map((x) => ({ type: (Object.hasOwn(TYPES_OK, x.p.type) ? x.p.type : "grammar") as ErrorType }));
  const by = scoreByType(types, g.results);
  const week = mondayOf();
  const prev = previousByType(userId, week);
  run("INSERT INTO review_sessions (user_id, mode, score, n, level, detail) VALUES (?, 'errors', ?, ?, 'normal', ?)",
    userId, g.score, valid.length, JSON.stringify(by));
  logDaily(userId, "errors");
  recordActivity(userId, Math.round(5 + g.score * 20), 8);
  return { correct: g.correct, total: g.total, score: g.score, byType: by.map((b) => ({ ...b, before: prev.get(b.type) ?? null })) };
}

const TYPES_OK: Record<ErrorType, true> = {
  s_es: true, agreement: true, tense: true, article: true, preposition: true, word_order: true, word_form: true, spelling: true,
  listening: true, vocab: true, grammar: true,
};

/** Đã làm bài luyện lỗi tuần này chưa, và lần gần nhất. */
export function drillStatus(userId: number) {
  const week = mondayOf();
  const last = one<{ day: string; score: number; detail: string }>(
    "SELECT date(created_at, '+7 hours') AS day, score, detail FROM review_sessions WHERE user_id = ? AND mode = 'errors' ORDER BY id DESC LIMIT 1", userId);
  return { week, doneThisWeek: !!last && last.day >= week, last: last ?? null };
}

/** Đủ lỗi để có bài luyện tuần (dùng cho kế hoạch Hôm nay). */
export function drillReady(userId: number) {
  return typedMistakes(userId).length >= DRILL_MIN_MISTAKES;
}
