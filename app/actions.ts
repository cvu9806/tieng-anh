"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { clear, hit, isLimited } from "@/lib/rateLimit";
import { sendMail } from "@/lib/mail";
import { checkResetToken, consumeResetToken, createResetToken } from "@/lib/reset";
import { revalidatePath } from "next/cache";
import { one, run } from "@/lib/db";
import { createSession, currentUser, destroySession, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { gradeAll, isCorrect, type Answer } from "@/lib/grade";
import { PLACEMENT } from "@/content/placement";
import { placeStage, type PlacementStep } from "@/lib/placement";
import { lessonById } from "@/content/lessons";
import { PASS_RATE, STAGE_TESTS, TEST_SIZE } from "@/content/stageTests";
import { validDraw } from "@/lib/stageDraw";
import { WRITING } from "@/content/practice";
import {
  completeLesson, exercisesOf, lessonStatuses, logDaily, markAchievementsSeen, recordActivity, recordMistakes, resolveMistake, reviewCard,
} from "@/lib/learning";
import type { Grade } from "@/lib/srs";
import { finishSession, scheduleFirstReview, type ReviewMode } from "@/lib/review";
import type { Level, Picked } from "@/lib/retrieval";
import { gradeWritingHeuristic, type WritingFeedback } from "@/lib/writingHeuristic";
import { gradeSpeakingAI, gradeWritingAI } from "@/lib/writingAI";
import { speakingHeuristic, type SpeakingFeedback } from "@/lib/speakingFeedback";
import { speakingQuestion } from "@/content/practice";
import { unlockAll } from "@/lib/admin";
import { topicById } from "@/content/topics";
import { questionsOf, readingById } from "@/content/reading";
import { listeningById, listeningQuestions } from "@/content/listening";
import { LEVEL_POINTS, roleplayById } from "@/content/roleplays";
import { addTopicCards } from "@/lib/learning";
import { finishDrill } from "@/lib/errorLog";
import type { DrillPick } from "@/lib/errorTypes";
import { attachRecording, briefFor, saveWeeklyOutput, weekPhrases } from "@/lib/weeklyOutput";
import { phrasesUsed, type OutputKind } from "@/lib/weekly";

export type FormState = { error?: string; email?: string; name?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- Tài khoản ----------
export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const keep = { email, name };
  const ip = await clientIp();
  if (isLimited(`signup:ip:${ip}`, 10, 60 * 60_000)) return { ...keep, error: "Bạn tạo quá nhiều tài khoản. Thử lại sau một giờ." };
  if (!name) return { ...keep, error: "Bạn nhập tên giúp mình nhé." };
  if (!EMAIL_RE.test(email)) return { ...keep, error: "Email chưa đúng định dạng." };
  if (password.length < 8) return { ...keep, error: "Mật khẩu cần ít nhất 8 ký tự." };
  if (one("SELECT id FROM users WHERE email = ?", email)) return { ...keep, error: "Email này đã có tài khoản. Bạn đăng nhập nhé." };
  hit(`signup:ip:${ip}`, 60 * 60_000);
  const r = run("INSERT INTO users (email, name, pass_hash) VALUES (?, ?, ?)", email, name, hashPassword(password));
  await createSession(Number(r.lastInsertRowid));
  redirect("/onboarding");
}

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

const LOGIN_WINDOW = 15 * 60_000;

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const ip = await clientIp();
  const kEmail = `login:email:${email}`;
  const kIp = `login:ip:${ip}`;
  if (isLimited(kEmail, 5, LOGIN_WINDOW) || isLimited(kIp, 20, LOGIN_WINDOW)) {
    return { email, error: "Bạn đăng nhập sai quá nhiều lần. Thử lại sau 15 phút, hoặc dùng Quên mật khẩu." };
  }
  const u = one<{ id: number; pass_hash: string }>("SELECT id, pass_hash FROM users WHERE email = ?", email);
  if (!u || !verifyPassword(password, u.pass_hash)) {
    hit(kEmail, LOGIN_WINDOW);
    hit(kIp, LOGIN_WINDOW);
    return { email, error: "Email hoặc mật khẩu chưa đúng." };
  }
  clear(kEmail);
  await createSession(u.id);
  redirect("/today");
}

// ---------- Quên mật khẩu ----------
export type ForgotState = { sent?: boolean; error?: string } | undefined;

export async function requestReset(_: ForgotState, fd: FormData): Promise<ForgotState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Email chưa đúng định dạng." };
  const ip = await clientIp();
  if (isLimited(`reset:ip:${ip}`, 10, 60 * 60_000) || isLimited(`reset:email:${email}`, 3, 60 * 60_000)) {
    return { error: "Bạn yêu cầu quá nhiều lần. Thử lại sau một giờ." };
  }
  hit(`reset:ip:${ip}`, 60 * 60_000);
  hit(`reset:email:${email}`, 60 * 60_000);
  const u = one<{ id: number; name: string }>("SELECT id, name FROM users WHERE email = ?", email);
  if (u) {
    const token = createResetToken(u.id);
    const h = await headers();
    const base = process.env.APP_URL || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
    try {
      await sendMail(email, "Đặt lại mật khẩu",
        `Chào ${u.name},\n\nBấm vào link dưới đây để đặt mật khẩu mới (hết hạn sau 30 phút):\n${base}/reset?token=${token}\n\nNếu bạn không yêu cầu, cứ bỏ qua email này.`);
    } catch {
      return { error: "Chưa gửi được email, bạn thử lại sau nhé." };
    }
  }
  // Luôn trả lời giống nhau để không lộ email nào đã đăng ký.
  return { sent: true };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const token = String(fd.get("token") ?? "");
  const password = String(fd.get("password") ?? "");
  const userId = checkResetToken(token);
  if (!userId) return { error: "Link đã hết hạn hoặc đã dùng. Bạn yêu cầu link mới nhé." };
  if (password.length < 8) return { error: "Mật khẩu cần ít nhất 8 ký tự." };
  run("UPDATE users SET pass_hash = ? WHERE id = ?", hashPassword(password), userId);
  consumeResetToken(token);
  run("DELETE FROM sessions WHERE user_id = ?", userId);
  await createSession(userId);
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
  if (r.passed) scheduleFirstReview(u.id, lessonId);
  revalidatePath("/today");
  revalidatePath("/path");
  return { ...g, ...r };
}

// ---------- Kiểm tra cuối chặng ----------
export async function submitStageTest(stage: number, indices: number[], answers: Answer[]) {
  const u = await requireUser();
  const bank = STAGE_TESTS[stage];
  if (!bank) throw new Error("Chặng này chưa có bài kiểm tra");
  if (stage > (u.stage ?? 0) && !unlockAll(u)) throw new Error("Chưa tới chặng này");
  if (!validDraw(bank, indices, TEST_SIZE)) throw new Error("Đề không hợp lệ, hãy tải lại trang");
  const exs = indices.map((i) => bank[i]);
  const g = gradeAll(exs, answers);
  const passed = g.score >= PASS_RATE;
  run("INSERT INTO stage_tests (user_id, stage, score, passed) VALUES (?, ?, ?, ?)", u.id, stage, g.score, passed ? 1 : 0);
  // Sổ lỗi lưu theo chỉ số câu trong ngân hàng (mảng thưa: chỉ có các câu của đề này).
  const res: boolean[] = [], ans: Answer[] = [];
  indices.forEach((bi, k) => { res[bi] = g.results[k]; ans[bi] = answers[k] ?? null; });
  recordMistakes(u.id, `test:${stage}`, bank, ans, res);
  recordActivity(u.id, passed ? 60 : 20, 20);
  let promoted = false;
  if (passed && stage === u.stage && stage < 7) {
    run("UPDATE users SET stage = ? WHERE id = ?", stage + 1, u.id);
    promoted = true;
  }
  revalidatePath("/path");
  return { ...g, passed, promoted };
}

// ---------- Ôn trộn bài cũ và ôn tổng hợp tuần ----------
export async function submitReviewSession(mode: ReviewMode, level: Level, picked: Picked[], answers: Answer[]) {
  const u = await requireUser();
  if (mode !== "daily" && mode !== "weekly") throw new Error("Sai kiểu ôn");
  const lv: Level = level === "easier" || level === "harder" ? level : "normal";
  // Không gọi revalidatePath: trang ôn sẽ dựng lại và mất màn kết quả. Trang Hôm nay luôn dựng mới (force-dynamic).
  return finishSession(u.id, mode, lv, picked.map((p) => ({ lessonId: String(p.lessonId), exIndex: Number(p.exIndex) })), answers);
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
  if (!m) return { correct: false, resolved: false, nextDays: 1 };
  const ex = exercisesOf(m.source)[m.ex_index];
  if (!ex) return { correct: false, resolved: false, nextDays: 1 };
  const correct = isCorrect(ex, answer);
  const nx = resolveMistake(u.id, id, correct);
  // Không revalidate ở đây: giữ thẻ trên màn hình để người học thấy phản hồi.
  return { correct, resolved: !!nx?.resolved, nextDays: nx?.dueInDays ?? 1 };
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
  logDaily(u.id, "write");
  recordActivity(u.id, 25, 15);
  return fb;
}

export async function saveSpeaking(sentence: string, transcript: string, score: number) {
  const u = await currentUser();
  if (!u) return;
  run("INSERT INTO speakings (user_id, sentence, transcript, score) VALUES (?, ?, ?, ?)",
    u.id, sentence.slice(0, 300), transcript.slice(0, 300), Math.max(0, Math.min(1, score)));
  logDaily(u.id, "speak");
  recordActivity(u.id, 3, 1);
}

export async function saveDictation(score: number) {
  const u = await currentUser();
  if (!u) return;
  logDaily(u.id, "listen");
  recordActivity(u.id, Math.max(0, Math.min(1, Number(score) || 0)) >= 0.8 ? 3 : 2, 1);
}

export async function updateProfile(fd: FormData) {
  const u = await requireUser();
  const name = String(fd.get("name") ?? "").trim();
  if (name) run("UPDATE users SET name = ? WHERE id = ?", name.slice(0, 80), u.id);
  redirect("/settings?saved=1");
}

export async function setEmailReminders(fd: FormData) {
  const u = await requireUser();
  run("UPDATE users SET email_reminders = ? WHERE id = ?", fd.get("on") ? 1 : 0, u.id);
  redirect("/settings?saved=1");
}

export async function gradeSpeakingAnswer(qId: string, transcript: string, seconds: number | null): Promise<SpeakingFeedback> {
  const u = await requireUser();
  const sq = speakingQuestion(qId);
  if (!sq) throw new Error("Không có câu hỏi này");
  const q = sq.cue ? `${sq.q} You should say: ${sq.cue.join("; ")}.` : sq.q;
  const clean = transcript.slice(0, 3000);
  const secs = seconds && seconds > 0 && seconds < 600 ? Math.round(seconds) : null;
  const fb = (await gradeSpeakingAI(q, clean, secs, sq.part)) ?? speakingHeuristic(clean, secs, sq.part);
  run("INSERT INTO speakings (user_id, sentence, transcript, score) VALUES (?, ?, ?, ?)", u.id, sq.q, clean, fb.bandLow / 9);
  logDaily(u.id, "speak");
  recordActivity(u.id, 8, 2);
  return fb;
}

export async function seenAchievements() {
  const u = await requireUser();
  markAchievementsSeen(u.id);
}

/** Thêm cả chủ đề vào thẻ ôn. Không gọi revalidatePath để màn kiểm tra không bị dựng lại. */
export async function addTopicToReview(topicId: string) {
  const u = await requireUser();
  const t = topicById(topicId);
  if (!t) return { added: 0 };
  addTopicCards(u.id, t);
  return { added: t.words.length };
}

/** Xong một lượt kiểm tra nhanh chủ đề: tính vào chuỗi ngày. */
export async function finishTopicQuiz(topicId: string, score: number) {
  const u = await requireUser();
  if (!topicById(topicId)) return;
  const s = Math.max(0, Math.min(1, Number(score) || 0));
  logDaily(u.id, "vocab");
  recordActivity(u.id, s >= 0.8 ? 5 : 3, 3);
}

/** Chấm bài đọc trên server (đáp án không tin client). */
export async function submitReading(passageId: string, answers: Answer[], seconds: number | null) {
  return gradePractice("read", passageId, answers, seconds);
}

export async function submitListening(trackId: string, answers: Answer[], seconds: number | null) {
  return gradePractice("listen", trackId, answers, seconds);
}

// Bài Đọc và bài Nghe cùng lưu ở bảng reading_attempts (mã bài r... và l... không trùng).
async function gradePractice(kind: "read" | "listen", id: string, answers: Answer[], seconds: number | null) {
  const u = await requireUser();
  const r = kind === "read" ? readingById(id) : listeningById(id);
  if (!r) throw new Error("Không có bài");
  const qs = kind === "read" ? questionsOf(r as NonNullable<ReturnType<typeof readingById>>) : listeningQuestions(r as NonNullable<ReturnType<typeof listeningById>>);
  const g = gradeAll(qs, answers.slice(0, qs.length));
  // Lưu kết quả theo dạng câu để tìm dạng yếu (lib/skillPick.ts).
  const types = r.sections.flatMap((s) => s.questions.map(() => s.type));
  const detail = JSON.stringify(types.map((t, i) => [t, g.results[i]]));
  run("INSERT INTO reading_attempts (user_id, passage_id, correct, total, seconds, detail) VALUES (?, ?, ?, ?, ?, ?)",
    u.id, r.id, g.correct, g.total, seconds == null ? null : Math.max(0, Math.min(7200, Math.round(Number(seconds) || 0))), detail);
  logDaily(u.id, kind === "read" ? "read" : "listen_test");
  recordActivity(u.id, Math.round(5 + g.score * 15), r.minutes);
  return { results: g.results, correct: g.correct, total: g.total };
}

/** Xong một hội thoại nhập vai: picks là chỉ số lựa chọn lần đầu ở mỗi lượt (theo thứ tự trong nội dung). */
export async function finishRoleplay(id: string, picks: number[]) {
  const u = await requireUser();
  const r = roleplayById(id);
  if (!r) throw new Error("Không có hội thoại");
  const pts = r.steps.reduce((n, st, i) => n + LEVEL_POINTS[st.choices[picks[i]]?.level ?? "bad"], 0);
  const total = r.steps.length * 2;
  run("INSERT INTO reading_attempts (user_id, passage_id, correct, total, seconds, detail) VALUES (?, ?, ?, ?, NULL, NULL)", u.id, r.id, pts, total);
  logDaily(u.id, "roleplay");
  recordActivity(u.id, Math.round(4 + (pts / total) * 8), 4);
  return { points: pts, total };
}

/** Xong một ván ghép cặp từ. */
export async function finishMatchGame(pairs: number, seconds: number, mistakes: number) {
  const u = await requireUser();
  const n = Math.max(0, Math.min(20, Math.round(Number(pairs) || 0)));
  if (n === 0) return;
  logDaily(u.id, "game");
  recordActivity(u.id, (Number(mistakes) || 0) === 0 ? 4 : 3, 2);
}

// ---------- Bài luyện lỗi tuần ----------
/** Không gọi revalidatePath để giữ màn kết quả (giống ôn trộn). */
export async function submitErrorDrill(picks: DrillPick[], answers: Answer[]) {
  const u = await requireUser();
  const clean = (Array.isArray(picks) ? picks : []).slice(0, 20)
    .map((p) => ({ key: String(p?.key ?? ""), type: String(p?.type ?? "grammar") as DrillPick["type"], own: !!p?.own }));
  return finishDrill(u.id, clean, Array.isArray(answers) ? answers : []);
}

// ---------- Bài nộp tuần ----------
export type WeeklyResult = {
  kind: OutputKind; bandLow: number; bandHigh: number; source: "ai" | "heuristic"; words: number;
  criteria: { name: string; note: string; ok: boolean }[]; suggestions: string[]; better?: string;
  phrases: string[]; used: string[];
};

export async function submitWeeklyOutput(kind: OutputKind, promptId: string, text: string, seconds: number | null): Promise<WeeklyResult> {
  const u = await requireUser();
  if (kind !== "write" && kind !== "speak") throw new Error("Sai loại bài");
  const brief = briefFor(u.id, u.stage ?? 0);
  const clean = String(text ?? "").slice(0, kind === "write" ? 8000 : 4000);
  const words = clean.trim() ? clean.trim().split(/\s+/).length : 0;
  if (words < 10) throw new Error("Bài quá ngắn");
  const phrases = weekPhrases(u.id);
  const used = phrasesUsed(clean, phrases);
  let r: WeeklyResult;
  let prompt: string;
  let secs: number | null = null;
  if (kind === "write") {
    const p = brief.write;
    if (p.id !== promptId) throw new Error("Đề tuần đã đổi, hãy tải lại trang");
    prompt = p.task;
    const fb = (await gradeWritingAI(p.task, clean, u.stage ?? 0)) ?? gradeWritingHeuristic(clean, p.minWords);
    run("INSERT INTO writings (user_id, prompt_id, text, band_low, band_high, feedback) VALUES (?, ?, ?, ?, ?, ?)",
      u.id, p.id, clean, fb.bandLow, fb.bandHigh, JSON.stringify(fb));
    logDaily(u.id, "write");
    r = { kind, bandLow: fb.bandLow, bandHigh: fb.bandHigh, source: fb.source, words: fb.words, criteria: fb.criteria, suggestions: fb.suggestions, phrases, used };
  } else {
    const q = brief.speak;
    if (q.id !== promptId) throw new Error("Đề tuần đã đổi, hãy tải lại trang");
    prompt = q.cue ? `${q.q} You should say: ${q.cue.join("; ")}.` : q.q;
    secs = seconds && seconds > 0 && seconds < 600 ? Math.round(seconds) : null;
    const fb = (await gradeSpeakingAI(prompt, clean, secs, q.part)) ?? speakingHeuristic(clean, secs, q.part);
    run("INSERT INTO speakings (user_id, sentence, transcript, score) VALUES (?, ?, ?, ?)", u.id, q.q, clean, fb.bandLow / 9);
    logDaily(u.id, "speak");
    r = { kind, bandLow: fb.bandLow, bandHigh: fb.bandHigh, source: fb.source, words: fb.words, criteria: fb.points, suggestions: fb.suggestions, better: fb.better, phrases, used };
  }
  saveWeeklyOutput(u.id, {
    kind, promptId, prompt, text: clean, words, secs, bandLow: r.bandLow, bandHigh: r.bandHigh,
    feedback: { source: r.source, criteria: r.criteria, suggestions: r.suggestions, better: r.better }, phrases: { all: phrases, used },
  });
  logDaily(u.id, "output");
  recordActivity(u.id, 40 + used.length * 4, 15);
  return r;
}

export async function attachWeeklyRecording(recordingId: number) {
  const u = await requireUser();
  return attachRecording(u.id, Number(recordingId));
}
