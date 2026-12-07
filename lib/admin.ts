import "server-only";
import { all, one } from "./db";
import { addDays, dayOf } from "./dates";
import type { User } from "./auth";
import { LESSONS } from "@/content/lessons";

export function isAdmin(u: User | null) {
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!u && list.includes(u.email.toLowerCase());
}

/**
 * Mở khóa toàn bộ bài, chặng và kiểm tra cuối chặng (để xem thử, soạn nội dung).
 * Bật cho mọi người bằng UNLOCK_ALL=1; tài khoản trong ADMIN_EMAILS luôn được mở khóa.
 * Người học thường vẫn mở bài dần theo lộ trình.
 */
export function unlockAll(u: User | null) {
  return process.env.UNLOCK_ALL === "1" || isAdmin(u);
}

const VN_DAY = "date(created_at, '+7 hours')";
const n = (sql: string, ...p: (string | number)[]) => one<{ n: number }>(sql, ...p)?.n ?? 0;

export function overview() {
  const today = dayOf();
  const active = (days: number) => n("SELECT COUNT(DISTINCT user_id) AS n FROM activity WHERE xp > 0 AND day > ?", addDays(today, -days));
  return {
    users: n("SELECT COUNT(*) AS n FROM users"),
    new7: n(`SELECT COUNT(*) AS n FROM users WHERE ${VN_DAY} > ?`, addDays(today, -7)),
    dau: active(1), wau: active(7), mau: active(30),
  };
}

/** Tỉ lệ quay lại: trong số người đăng ký đủ lâu, bao nhiêu % có học đúng ngày thứ N sau ngày đăng ký. */
export function retention(dayN: number, lookback = 60) {
  const today = dayOf();
  const r = one<{ cohort: number; back: number }>(
    `SELECT COUNT(*) AS cohort,
            SUM(EXISTS (SELECT 1 FROM activity a WHERE a.user_id = u.id AND a.xp > 0 AND a.day = date(${VN_DAY.replace("created_at", "u.created_at")}, '+${dayN} days'))) AS back
     FROM users u WHERE date(u.created_at, '+7 hours') <= ? AND date(u.created_at, '+7 hours') > ?`,
    addDays(today, -dayN), addDays(today, -lookback));
  return { cohort: r?.cohort ?? 0, back: r?.back ?? 0, rate: r && r.cohort ? (r.back ?? 0) / r.cohort : null };
}

export function funnel() {
  return [
    { step: "Đăng ký", n: n("SELECT COUNT(*) AS n FROM users") },
    { step: "Đặt mục tiêu", n: n("SELECT COUNT(*) AS n FROM users WHERE minutes_per_day IS NOT NULL") },
    { step: "Xếp chặng xong", n: n("SELECT COUNT(*) AS n FROM users WHERE stage IS NOT NULL") },
    { step: "Xong bài đầu tiên", n: n("SELECT COUNT(DISTINCT user_id) AS n FROM lesson_progress WHERE completed_at IS NOT NULL") },
    { step: "Học từ 2 ngày trở lên", n: n("SELECT COUNT(*) AS n FROM (SELECT user_id FROM activity WHERE xp > 0 GROUP BY user_id HAVING COUNT(*) >= 2)") },
    { step: "Học từ 7 ngày trở lên", n: n("SELECT COUNT(*) AS n FROM (SELECT user_id FROM activity WHERE xp > 0 GROUP BY user_id HAVING COUNT(*) >= 7)") },
    { step: "Qua một bài kiểm tra cuối chặng", n: n("SELECT COUNT(DISTINCT user_id) AS n FROM stage_tests WHERE passed = 1") },
  ];
}

export function stageDistribution() {
  return all<{ stage: number; n: number }>("SELECT stage, COUNT(*) AS n FROM users WHERE stage IS NOT NULL GROUP BY stage ORDER BY stage");
}

export function lessonStats() {
  const rows = all<{ lesson_id: string; learners: number; passed: number; avg: number; attempts: number }>(
    `SELECT lesson_id, COUNT(*) AS learners, SUM(completed_at IS NOT NULL) AS passed, AVG(best_score) AS avg, SUM(attempts) AS attempts
     FROM lesson_progress GROUP BY lesson_id`);
  const map = new Map(rows.map((r) => [r.lesson_id, r]));
  return LESSONS.map((l) => ({ id: l.id, stage: l.stage, title: l.title, ...(map.get(l.id) ?? { learners: 0, passed: 0, avg: 0, attempts: 0 }) }));
}

export function topMistakes(limit = 15) {
  return all<{ source: string; ex_index: number; users: number; times: number }>(
    `SELECT source, ex_index, COUNT(DISTINCT user_id) AS users, SUM(times) AS times FROM mistakes
     GROUP BY source, ex_index ORDER BY users DESC, times DESC LIMIT ?`, limit);
}
