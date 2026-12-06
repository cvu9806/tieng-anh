import { all, run } from "@/lib/db";
import { dayOf } from "@/lib/dates";
import { sendMail } from "@/lib/mail";
import { computeStreak } from "@/lib/dates";

/**
 * Gửi email nhắc học. Gọi mỗi giờ (ví dụ Railway Cron: `0 * * * *`) với header
 * `Authorization: Bearer <CRON_SECRET>`. Gửi cho người có giờ nhắc rơi vào giờ hiện tại (giờ Việt Nam),
 * bật nhắc email, hôm nay chưa học và chưa được nhắc.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Không có quyền", { status: 401 });
  const today = dayOf();
  const hourVN = String((new Date().getUTCHours() + 7) % 24).padStart(2, "0");
  const users = all<{ id: number; email: string; name: string; minutes_per_day: number | null }>(
    `SELECT u.id, u.email, u.name, u.minutes_per_day FROM users u
     WHERE u.email_reminders = 1 AND substr(COALESCE(u.reminder_time, '21:00'), 1, 2) = ?
       AND COALESCE(u.last_reminded, '') <> ?
       AND NOT EXISTS (SELECT 1 FROM activity a WHERE a.user_id = u.id AND a.day = ? AND a.xp > 0)`,
    hourVN, today, today);
  const base = process.env.APP_URL || new URL(req.url).origin;
  let sent = 0;
  for (const u of users) {
    const days = all<{ day: string }>("SELECT day FROM activity WHERE user_id = ? AND xp > 0 ORDER BY day DESC LIMIT 400", u.id).map((r) => r.day);
    const { streak } = computeStreak(days, today);
    const subject = streak > 0 ? `Giữ chuỗi ${streak} ngày nhé, ${u.name}` : `${u.minutes_per_day ?? 15} phút tiếng Anh hôm nay?`;
    const text = `Chào ${u.name},\n\n${streak > 0 ? `Bạn đang có chuỗi ${streak} ngày. ` : ""}Hôm nay bạn chưa học. Chỉ cần 5 phút ôn nhanh là giữ được chuỗi:\n${base}/review?quick=1\n\nTắt email nhắc trong Cài đặt: ${base}/settings`;
    try {
      await sendMail(u.email, subject, text);
      run("UPDATE users SET last_reminded = ? WHERE id = ?", today, u.id);
      sent++;
    } catch { /* bỏ qua, lần sau thử lại */ }
  }
  return Response.json({ hour: hourVN, candidates: users.length, sent });
}
