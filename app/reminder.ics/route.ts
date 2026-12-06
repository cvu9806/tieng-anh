import { currentUser } from "@/lib/auth";

// Tệp lịch: một sự kiện lặp hằng ngày vào giờ nhắc, có chuông báo. Mở trên điện thoại để thêm vào Lịch.
export async function GET(req: Request) {
  const u = await currentUser();
  if (!u) return new Response("Cần đăng nhập", { status: 401 });
  const [hh, mm] = (u.reminder_time ?? "21:00").split(":").map(Number);
  const base = process.env.APP_URL || new URL(req.url).origin;
  const pad = (n: number) => String(n).padStart(2, "0");
  const now = new Date();
  const start = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(hh)}${pad(mm)}00`;
  const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const minutes = u.minutes_per_day ?? 15;
  const end = new Date(Date.UTC(2000, 0, 1, hh, mm + minutes));
  const endStr = `${start.slice(0, 9)}${pad(end.getUTCHours())}${pad(end.getUTCMinutes())}00`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Chang//Nhac hoc//VI", "CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE", "TZID:Asia/Ho_Chi_Minh", "BEGIN:STANDARD", "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0700", "TZOFFSETTO:+0700", "TZNAME:ICT", "END:STANDARD", "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:chang-reminder-${u.id}@chang`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${start}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${endStr}`,
    "RRULE:FREQ=DAILY",
    `SUMMARY:Học tiếng Anh ${minutes} phút`,
    `DESCRIPTION:Giữ chuỗi ngày học. Mở ${base}/today`,
    `URL:${base}/today`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Đến giờ học tiếng Anh", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return new Response(ics, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="nhac-hoc.ics"' },
  });
}
