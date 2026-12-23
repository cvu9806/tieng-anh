import "server-only";
import { all, one, run } from "./db";
import { addDays, dayOf, mondayOf } from "./dates";
import { isAdmin } from "./admin";
import type { User } from "./auth";
import { aiLimits, aiModel, costUsd, leftOf, type AiKind, type AiStatus } from "./aiConfig";

/**
 * Mỗi lần gọi API là một dòng trong ai_usage.
 * pending: đang chấm; ok: có kết quả; refused: Claude từ chối; bad: trả lời không dùng được; error: gọi không thành công.
 * Lượt "bad" và "error" không trừ vào lượt của người học.
 */
export type UsageStatus = "ok" | "refused" | "bad" | "error";

function usedThisWeek(userId: number, kind: AiKind) {
  return one<{ n: number }>("SELECT COUNT(*) AS n FROM ai_usage WHERE user_id = ? AND kind = ? AND day >= ? AND status NOT IN ('bad', 'error')",
    userId, kind, mondayOf())?.n ?? 0;
}

function totalToday() {
  return one<{ n: number }>("SELECT COUNT(*) AS n FROM ai_usage WHERE day = ? AND status != 'error'", dayOf())?.n ?? 0;
}

/** Tài khoản trong ADMIN_EMAILS không bị giới hạn theo tuần. */
export function aiStatus(u: User, kind: AiKind): AiStatus {
  if (!process.env.ANTHROPIC_API_KEY) return { on: false, left: null };
  const max = isAdmin(u) ? null : aiLimits()[kind];
  return max === 0 ? { on: false, left: null } : { on: true, left: leftOf(max, usedThisWeek(u.id, kind)) };
}

export type Reservation = { id: number } | { blocked: "off" | "user" | "total" };

/** Giữ một lượt trước khi gọi API, để bấm nộp nhiều lần cùng lúc cũng không vượt giới hạn. */
export function reserve(u: User, kind: AiKind): Reservation {
  const s = aiStatus(u, kind);
  if (!s.on) return { blocked: "off" };
  if (s.left !== null && s.left <= 0) return { blocked: "user" };
  const cap = aiLimits().totalPerDay;
  if (cap !== null && totalToday() >= cap) return { blocked: "total" };
  const r = run("INSERT INTO ai_usage (user_id, day, kind, model, status) VALUES (?, ?, ?, ?, 'pending')", u.id, dayOf(), kind, aiModel());
  return { id: Number(r.lastInsertRowid) };
}

export function settle(id: number, status: UsageStatus, model?: string, input = 0, output = 0) {
  run("UPDATE ai_usage SET status = ?, model = COALESCE(?, model), input_tokens = ?, output_tokens = ? WHERE id = ?", status, model ?? null, input, output, id);
}

/** Tổng hợp cho trang quản trị. */
export function usageReport(days = 30) {
  const rows = all<{ model: string; kind: AiKind; calls: number; failed: number; users: number; input: number; output: number }>(
    `SELECT model, kind, COUNT(*) AS calls, SUM(status IN ('bad', 'error', 'refused')) AS failed, COUNT(DISTINCT user_id) AS users,
            SUM(input_tokens) AS input, SUM(output_tokens) AS output
     FROM ai_usage WHERE day > ? GROUP BY model, kind ORDER BY calls DESC`, addDays(dayOf(), -days));
  return {
    on: !!process.env.ANTHROPIC_API_KEY, model: aiModel(), limits: aiLimits(), today: totalToday(),
    rows: rows.map((r) => ({ ...r, cost: costUsd(r.model, r.input, r.output) })),
  };
}
