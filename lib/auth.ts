import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { one, run } from "./db";

export type User = {
  id: number;
  email: string;
  name: string;
  target_band: number | null;
  minutes_per_day: number | null;
  exam_date: string | null;
  reminder_time: string | null;
  stage: number | null;
  placed_at: string | null;
  xp: number;
  email_reminders: number;
};

const USER_COLS = "u.id, u.email, u.name, u.target_band, u.minutes_per_day, u.exam_date, u.reminder_time, u.stage, u.placed_at, u.xp, u.email_reminders";
const COOKIE = "sid";
const DAYS = 30;

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [, saltHex, hashHex] = stored.split("$");
  if (!saltHex || !hashHex) return false;
  const hash = crypto.scryptSync(pw, Buffer.from(saltHex, "hex"), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + DAYS * 86400_000);
  run("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", token, userId, expires.toISOString());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1",
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) run("DELETE FROM sessions WHERE token = ?", t);
  c.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const u = one<User>(
    `SELECT ${USER_COLS}
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?`,
    t,
    new Date().toISOString(),
  );
  return u ?? null;
}

export function userById(id: number): User | null {
  return one<User>(`SELECT ${USER_COLS} FROM users u WHERE u.id = ?`, id) ?? null;
}

/** Bắt buộc đăng nhập; mặc định còn bắt buộc đã đặt mục tiêu và đã xếp chặng. */
export async function requireUser(opts: { onboarded?: boolean; placed?: boolean } = {}): Promise<User> {
  const { onboarded = true, placed = true } = opts;
  const u = await currentUser();
  if (!u) redirect("/login");
  if (onboarded && u.minutes_per_day == null) redirect("/onboarding");
  if (placed && u.stage == null) redirect("/placement");
  return u;
}
