// Ngày theo giờ Việt Nam (UTC+7), định dạng YYYY-MM-DD.
export const TZ_OFFSET_MIN = 7 * 60;

export function dayOf(d: Date = new Date()): string {
  return new Date(d.getTime() + TZ_OFFSET_MIN * 60_000).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  const d = new Date(day + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Chuỗi ngày học liên tiếp, tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học). */
export function computeStreak(activeDays: string[], today: string = dayOf()): { streak: number; doneToday: boolean } {
  const set = new Set(activeDays);
  const doneToday = set.has(today);
  let cur = doneToday ? today : addDays(today, -1);
  let streak = 0;
  while (set.has(cur)) { streak++; cur = addDays(cur, -1); }
  return { streak, doneToday };
}
