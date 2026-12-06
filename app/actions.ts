"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { one, run } from "@/lib/db";
import { createSession, currentUser, destroySession, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { gradeAll, isCorrect, type Answer } from "@/lib/grade";
import { PLACEMENT } from "@/content/placement";
import { placeStage, type PlacementStep } from "@/lib/placement";
import { lessonById } from "@/content/lessons";
import { PASS_RATE, STAGE_TESTS } from "@/content/stageTests";
import { WRITING } from "@/content/practice";
import {
  completeLesson, exercisesOf, lessonStatuses, recordActivity, recordMistakes, resolveMistake, reviewCard,
} from "@/lib/learning";
import type { Grade } from "@/lib/srs";
import { gradeWritingHeuristic, type WritingFeedback } from "@/lib/writingHeuristic";
import { gradeWritingAI } from "@/lib/writingAI";

export type FormState = { error?: string; email?: string; name?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- Tài khoản ----------
export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const keep = { email, name };
  if (!name) return { ...keep, error: "Bạn nhập tên giúp mình nhé." };
  if (!EMAIL_RE.test(email)) return { ...keep, error: "Email chưa đúng định dạng." };
  if (password.length < 8) return { ...keep, error: "Mật khẩu cần ít nhất 8 ký tự." };
  if (one("SELECT id FROM users WHERE email = ?", email)) return { ...keep, error: "Email này đã có tài khoản. Bạn đăng nhập nhé." };
  const r = run("INSERT INTO users (email, name, pass_hash) VALUES (?, ?, ?)", email, name, hashPassword(password));
  await createSession(Number(r.lastInsertRowid));
  redirect("/onboarding");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const u = one<{ id: number; pass_hash: string }>("SELECT id, pass_hash FROM users WHERE email = ?", email);
  if (!u || !verifyPassword(password, u.pass_hash)) return { email, error: "Email hoặc mật khẩu chưa đúng." };
  await createSession(u.id);
  redirect("/today");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function saveGoals(fd: FormData) {
  const u = await requireUser({ onboarded: false, placed: false });
  const band = Number(fd.get("target_band") ?? 6.5);
  const minutes = Number(fd.get("minutes_per_day") ?? 15);
  const exam = String(fd.get("exam_date") ?? "").trim() || null;
  const reminder = String(fd.get("reminder_time") ?? "").trim() || null;
  run("UPDATE users SET target_band = ?, minutes_per_day = ?, exam_date = ?, reminder_time = ? WHERE id = ?",
    Math.min(9, Math.max(4, band)), Math.min(120, Math.max(5, minutes)), exam, reminder, u.id);
  const back = String(fd.get("back") ?? "");
  redirect(back === "settings" ? "/settings?saved=1" : u.stage == null ? "/placement" : "/today");
}

// ---------- Xếp chặng ----------
export async function submitPlacement(answers: { index: number; answer: Answer }[], selfReport: string) {
  const u = await requireUser({ placed: false });
  const history: PlacementStep[] = answers
    .filter((a) => PLACEMENT[a.index])
    .map((a) => ({ index: a.index, correct: isCorrect(PLACEMENT[a.index], a.answer) }));
  const res = placeStage(PLACEMENT, history);
  run("INSERT INTO placements (user_id, stage, detail) VALUES (?, ?, ?)", u.id, res.stage, JSON.stringify({ ...res, selfReport, history }));
  run("UPDATE users SET stage = ?, placed_at = datetime('now') WHERE id = ?", res.stage, u.id);
  recordActivity(u.id, 15, 15);
  redirect("/placement/result");
}

export async function skipPlacement() {
  const u = await requireUser({ placed: false });
  run("INSERT INTO placements (user_id, stage, detail) VALUES (?, 0, ?)", u.id, JSON.stringify({ skipped: true }));
  run("UPDATE users SET stage = 0, placed_at = datetime('now') WHERE id = ?", u.id);
  redirect("/today");
}

// ---------- Bài học ----------
export async function submitLesson(lessonId: string, answers: Answer[]) {
  const u = await requireUser();
  const lesson = lessonById(lessonId);
  if (!lesson) throw new Error("Không tìm thấy bài học");
  if (lessonStatuses(u).get(lessonId) === "locked") throw new Error("Bài này chưa mở");
  const g = gradeAll(lesson.exercises, answers);
  recordMistakes(u.id, `lesson:${lessonId}`, lesson.exercises, answers, g.results);
  const r = completeLesson(u, lesson, g.score);
  revalidatePath("/today");
  revalidatePath("/path");
  return { ...g, ...r };
}

// ---------- Kiểm tra cuối chặng ----------
export async function submitStageTest(stage: number, answers: Answer[]) {
  const u = await requireUser();
  const exs = STAGE_TESTS[stage];
  if (!exs) throw new Error("Chặng này chưa có bài kiểm tra");
  if (stage > (u.stage ?? 0)) throw new Error("Chưa tới chặng này");
  const g = gradeAll(exs, answers);
  const passed = g.score >= PASS_RATE;
  run("INSERT INTO stage_tests (user_id, stage, score, passed) VALUES (?, ?, ?, ?)", u.id, stage, g.score, passed ? 1 : 0);
  recordMistakes(u.id, `test:${stage}`, exs, answers, g.results);
  recordActivity(u.id, passed ? 60 : 20, 20);
  let promoted = false;
  if (passed && stage === u.stage && stage < 7) {
    run("UPDATE users SET stage = ? WHERE id = ?", stage + 1, u.id);
    promoted = true;
  }
  revalidatePath("/path");
  return { ...g, passed, promoted };
}

// ---------- Ôn tập và sổ lỗi ----------
export async function gradeCard(cardId: string, grade: Grade) {
  const u = await requireUser();
  if (!["again", "hard", "good", "easy"].includes(grade)) return;
  reviewCard(u.id, cardId, grade);
}

export async function retryMistake(id: number, answer: Answer) {
  const u = await requireUser();
  const m = one<{ source: string; ex_index: number }>("SELECT source, ex_index FROM mistakes WHERE id = ? AND user_id = ?", id, u.id);
  if (!m) return { correct: false };
  const ex = exercisesOf(m.source)[m.ex_index];
  if (!ex) return { correct: false };
  const correct = isCorrect(ex, answer);
  resolveMistake(u.id, id, correct);
  // Không revalidate ở đây: giữ thẻ trên màn hình để người học thấy phản hồi.
  return { correct };
}

// ---------- Luyện Viết, Nói ----------
export async function submitWriting(promptId: string, text: string): Promise<WritingFeedback> {
  const u = await requireUser();
  const p = WRITING.find((w) => w.id === promptId);
  if (!p) throw new Error("Không có đề này");
  const clean = text.slice(0, 8000);
  const fb = (await gradeWritingAI(p.task, clean, u.stage ?? 0)) ?? gradeWritingHeuristic(clean, p.minWords);
  run("INSERT INTO writings (user_id, prompt_id, text, band_low, band_high, feedback) VALUES (?, ?, ?, ?, ?, ?)",
    u.id, promptId, clean, fb.bandLow, fb.bandHigh, JSON.stringify(fb));
  recordActivity(u.id, 25, 15);
  return fb;
}

export async function saveSpeaking(sentence: string, transcript: string, score: number) {
  const u = await currentUser();
  if (!u) return;
  run("INSERT INTO speakings (user_id, sentence, transcript, score) VALUES (?, ?, ?, ?)",
    u.id, sentence.slice(0, 300), transcript.slice(0, 300), Math.max(0, Math.min(1, score)));
  recordActivity(u.id, 3, 1);
}

export async function updateProfile(fd: FormData) {
  const u = await requireUser();
  const name = String(fd.get("name") ?? "").trim();
  if (name) run("UPDATE users SET name = ? WHERE id = ?", name.slice(0, 80), u.id);
  redirect("/settings?saved=1");
}
