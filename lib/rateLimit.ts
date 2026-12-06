import "server-only";
import { one, run } from "./db";

/** Đếm số lần trong một cửa sổ thời gian. Trả về true nếu đã vượt giới hạn. */
export function isLimited(key: string, max: number, windowMs: number): boolean {
  const r = one<{ count: number; window_start: number }>("SELECT count, window_start FROM rate_limits WHERE key = ?", key);
  return !!r && Date.now() - r.window_start < windowMs && r.count >= max;
}

export function hit(key: string, windowMs: number) {
  const now = Date.now();
  const r = one<{ count: number; window_start: number }>("SELECT count, window_start FROM rate_limits WHERE key = ?", key);
  if (!r || now - r.window_start >= windowMs) {
    run("INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start", key, now);
  } else {
    run("UPDATE rate_limits SET count = count + 1 WHERE key = ?", key);
  }
}

export function clear(key: string) {
  run("DELETE FROM rate_limits WHERE key = ?", key);
}
