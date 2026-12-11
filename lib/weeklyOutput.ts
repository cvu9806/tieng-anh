import "server-only";
import { all, one, run } from "./db";
import { lessonById } from "@/content/lessons";
import { mondayOf } from "./dates";
import { pickBrief, pickPhrases, weekStreak, type Brief, type OutputKind } from "./weekly";
import { errorSummary } from "./errorLog";
import { ERROR_TYPES } from "./errorTypes";

export type WeeklyRow = {
  id: number; week: string; kind: OutputKind; prompt_id: string; prompt: string; text: string; words: number; secs: number | null;
  band_low: number | null; band_high: number | null; feedback: string; phrases: string | null; recording_id: number | null;
  attempts: number; updated_at: string;
};

export function weeklyRows(userId: number, limit = 60) {
  return all<WeeklyRow>("SELECT * FROM weekly_outputs WHERE user_id = ? ORDER BY week DESC LIMIT ?", userId, limit);
}

export function thisWeekOutput(userId: number) {
  return one<WeeklyRow>("SELECT * FROM weekly_outputs WHERE user_id = ? AND week = ?", userId, mondayOf());
}

/** Đề tuần này: không lặp đề đã nộp ở các tuần trước. */
export function briefFor(userId: number, stage: number, monday = mondayOf()): Brief {
  const used = all<{ prompt_id: string }>("SELECT prompt_id FROM weekly_outputs WHERE user_id = ? AND week < ?", userId, monday).map((r) => r.prompt_id);
  return pickBrief(stage, monday, used);
}

/** Cụm từ nên dùng trong bài: từ các bài học xong 7 ngày qua, không có thì từ 3 bài gần nhất. */
export function weekPhrases(userId: number) {
  const recent = all<{ lesson_id: string }>(
    `SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed_at IS NOT NULL
     ORDER BY (completed_at >= datetime('now', '-7 days')) DESC, completed_at DESC LIMIT 6`, userId);
  const vocab = recent.flatMap((r) => lessonById(r.lesson_id)?.vocab.map((v) => v.en) ?? []);
  return pickPhrases(vocab, 5);
}

/** Lỗi hay gặp nhất để người học tự soát trước khi nộp. */
export function watchOut(userId: number) {
  const top = errorSummary(userId)[0];
  return top ? { name: ERROR_TYPES[top.type].name, tip: ERROR_TYPES[top.type].tip } : null;
}

export function outputStreak(userId: number) {
  const weeks = all<{ week: string }>("SELECT week FROM weekly_outputs WHERE user_id = ?", userId).map((r) => r.week);
  return weekStreak(weeks, mondayOf());
}

export function saveWeeklyOutput(userId: number, o: {
  kind: OutputKind; promptId: string; prompt: string; text: string; words: number; secs: number | null;
  bandLow: number; bandHigh: number; feedback: unknown; phrases: { all: string[]; used: string[] };
}) {
  const week = mondayOf();
  run(`INSERT INTO weekly_outputs (user_id, week, kind, prompt_id, prompt, text, words, secs, band_low, band_high, feedback, phrases)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, week) DO UPDATE SET kind = excluded.kind, prompt_id = excluded.prompt_id, prompt = excluded.prompt,
         text = excluded.text, words = excluded.words, secs = excluded.secs, band_low = excluded.band_low, band_high = excluded.band_high,
         feedback = excluded.feedback, phrases = excluded.phrases, recording_id = NULL, attempts = attempts + 1, updated_at = datetime('now')`,
    userId, week, o.kind, o.promptId, o.prompt, o.text, o.words, o.secs, o.bandLow, o.bandHigh, JSON.stringify(o.feedback), JSON.stringify(o.phrases));
  return week;
}

/** Gắn bản ghi âm (đã tải lên) vào bài nộp Nói của tuần này. */
export function attachRecording(userId: number, recordingId: number) {
  const rec = one<{ id: number }>("SELECT id FROM recordings WHERE id = ? AND user_id = ? AND kind = 'weekly'", recordingId, userId);
  if (!rec) return false;
  run("UPDATE weekly_outputs SET recording_id = ? WHERE user_id = ? AND week = ? AND kind = 'speak'", recordingId, userId, mondayOf());
  return true;
}
