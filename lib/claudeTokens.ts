import "server-only";
import crypto from "node:crypto";
import { all, one, run } from "./db";
import { userById, type User } from "./auth";

// Mã kết nối Claude: mỗi lần tải tệp kết nối là một mã riêng, chỉ lưu bản băm.
const MAX_PER_USER = 5;
const hash = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

export type ClaudeToken = { id: number; created_at: string; last_used_at: string | null };

/** Tạo mã mới; quá 5 mã thì bỏ mã lâu không dùng nhất. */
export function createClaudeToken(userId: number): string {
  const token = `chang_${crypto.randomBytes(32).toString("hex")}`;
  run("INSERT INTO claude_tokens (user_id, token_hash) VALUES (?, ?)", userId, hash(token));
  run(`DELETE FROM claude_tokens WHERE user_id = ? AND id NOT IN
       (SELECT id FROM claude_tokens WHERE user_id = ? ORDER BY COALESCE(last_used_at, created_at) DESC, id DESC LIMIT ?)`, userId, userId, MAX_PER_USER);
  return token;
}

export function userFromClaudeToken(token: string): User | null {
  const t = one<{ id: number; user_id: number }>("SELECT id, user_id FROM claude_tokens WHERE token_hash = ?", hash(token));
  if (!t) return null;
  run("UPDATE claude_tokens SET last_used_at = datetime('now') WHERE id = ?", t.id);
  return userById(t.user_id);
}

export function claudeTokens(userId: number) {
  return all<ClaudeToken>("SELECT id, created_at, last_used_at FROM claude_tokens WHERE user_id = ? ORDER BY id DESC", userId);
}

export function revokeClaudeToken(userId: number, id: number) {
  run("DELETE FROM claude_tokens WHERE id = ? AND user_id = ?", id, userId);
}
