"use server";
import { one, run } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { gradeAll, type Answer } from "@/lib/grade";
import { mockById } from "@/content/mock";
import { bandFromRatio, bandOfRange, overallBand, roundIelts, type MockScores } from "@/lib/mock";
import { gradeWritingHeuristic, type WritingFeedback } from "@/lib/writingHeuristic";
import { speakingHeuristic, type SpeakingFeedback } from "@/lib/speakingFeedback";
import { gradeSpeakingAI, gradeWritingAI } from "@/lib/writingAI";
import { logDaily, recordActivity } from "@/lib/learning";

type Row = { id: number; user_id: number; mock_id: string; listening: number | null; reading: number | null; writing: number | null; speaking: number | null; detail: string; finished_at: string | null };
type Detail = { speaking?: { i: number; band: number }[]; [k: string]: unknown };

async function attempt(id: number) {
  const u = await requireUser();
  const a = one<Row>("SELECT * FROM mock_attempts WHERE id = ? AND user_id = ?", id, u.id);
  if (!a) throw new Error("Không tìm thấy bài thi");
  if (a.finished_at) throw new Error("Bài thi này đã nộp");
  const mock = mockById(a.mock_id);
  if (!mock) throw new Error("Không có đề này");
  return { u, a, mock, detail: JSON.parse(a.detail) as Detail };
}

const saveDetail = (id: number, d: Detail) => run("UPDATE mock_attempts SET detail = ? WHERE id = ?", JSON.stringify(d), id);

export async function startMock(mockId: string): Promise<number> {
  const u = await requireUser();
  if (!mockById(mockId)) throw new Error("Không có đề này");
  const r = run("INSERT INTO mock_attempts (user_id, mock_id) VALUES (?, ?)", u.id, mockId);
  return Number(r.lastInsertRowid);
}

/** Chấm Nghe hoặc Đọc trên server, trả về band ước tính. */
export async function submitMockSection(attemptId: number, section: "listening" | "reading", answers: Answer[]) {
  const { a, mock, detail } = await attempt(attemptId);
  const qs = mock[section].flatMap((p) => p.questions);
  const g = gradeAll(qs, answers.slice(0, qs.length));
  const band = bandFromRatio(g.correct, g.total);
  detail[section] = { answers: answers.slice(0, qs.length), results: g.results };
  saveDetail(a.id, detail);
  run(`UPDATE mock_attempts SET ${section} = ? WHERE id = ?`, band, a.id);
  return { correct: g.correct, total: g.total, band, results: g.results };
}

export async function gradeMockWriting(attemptId: number, text: string): Promise<WritingFeedback & { band: number }> {
  const { u, a, mock, detail } = await attempt(attemptId);
  const clean = text.slice(0, 8000);
  const fb = (await gradeWritingAI(mock.writing.task, clean, u.stage ?? 0)) ?? gradeWritingHeuristic(clean, mock.writing.minWords);
  const band = bandOfRange(fb.bandLow, fb.bandHigh);
  run("INSERT INTO writings (user_id, prompt_id, text, band_low, band_high, feedback) VALUES (?, ?, ?, ?, ?, ?)",
    u.id, `${mock.id}:writing`, clean, fb.bandLow, fb.bandHigh, JSON.stringify(fb));
  detail.writing = { words: fb.words, band };
  saveDetail(a.id, detail);
  run("UPDATE mock_attempts SET writing = ? WHERE id = ?", band, a.id);
  logDaily(u.id, "write");
  return { ...fb, band };
}

export async function gradeMockSpeaking(attemptId: number, i: number, transcript: string, seconds: number | null): Promise<SpeakingFeedback> {
  const { u, a, mock, detail } = await attempt(attemptId);
  const sq = mock.speaking[i];
  if (!sq) throw new Error("Không có câu hỏi này");
  const q = sq.cue ? `${sq.q} You should say: ${sq.cue.join("; ")}.` : sq.q;
  const clean = transcript.slice(0, 3000);
  const secs = seconds && seconds > 0 && seconds < 600 ? Math.round(seconds) : null;
  const fb = (await gradeSpeakingAI(q, clean, secs, sq.part)) ?? speakingHeuristic(clean, secs, sq.part);
  run("INSERT INTO speakings (user_id, sentence, transcript, score) VALUES (?, ?, ?, ?)", u.id, sq.q, clean, fb.bandLow / 9);
  const list = (detail.speaking ?? []).filter((x) => x.i !== i);
  list.push({ i, band: bandOfRange(fb.bandLow, fb.bandHigh) });
  detail.speaking = list;
  saveDetail(a.id, detail);
  // Band Nói = trung bình các câu đã trả lời (đủ cả 3 phần thì mới tính vào band tổng).
  const avg = list.length === mock.speaking.length ? roundIelts(list.reduce((s, x) => s + x.band, 0) / list.length) : null;
  run("UPDATE mock_attempts SET speaking = ? WHERE id = ?", avg, a.id);
  logDaily(u.id, "speak");
  return fb;
}

export async function finishMock(attemptId: number): Promise<MockScores & { overall: number | null }> {
  const { u, a } = await attempt(attemptId);
  const fresh = one<Row>("SELECT * FROM mock_attempts WHERE id = ?", a.id)!;
  const scores: MockScores = { listening: fresh.listening, reading: fresh.reading, writing: fresh.writing, speaking: fresh.speaking };
  const overall = overallBand(scores);
  run("UPDATE mock_attempts SET overall = ?, finished_at = datetime('now') WHERE id = ?", overall, a.id);
  recordActivity(u.id, 60, 20);
  return { ...scores, overall };
}
