import "server-only";
import crypto from "node:crypto";
import { one, run } from "./db";

const sha = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
const TTL_MIN = 30;

export function createResetToken(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  run("DELETE FROM password_resets WHERE user_id = ?", userId);
  run("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    sha(token), userId, new Date(Date.now() + TTL_MIN * 60_000).toISOString());
  return token;
}

export function checkResetToken(token: string): number | null {
  const r = one<{ user_id: number; expires_at: string; used: number }>(
    "SELECT user_id, expires_at, used FROM password_resets WHERE token_hash = ?", sha(token));
  if (!r || r.used || r.expires_at < new Date().toISOString()) return null;
  return r.user_id;
}

export function consumeResetToken(token: string) {
  run("UPDATE password_resets SET used = 1 WHERE token_hash = ?", sha(token));
}
