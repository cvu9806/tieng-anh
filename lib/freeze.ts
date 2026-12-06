import { addDays } from "./dates.ts";

export const MAX_FREEZES = 2;

/**
 * Khi người học quay lại hôm nay sau đúng MỘT ngày nghỉ, dùng thẻ đóng băng cho ngày nghỉ đó
 * để giữ chuỗi. Trả về ngày cần đóng băng, hoặc null.
 */
export function dayToFreeze(activeOrFrozen: Set<string>, today: string, freezes: number): string | null {
  if (freezes <= 0) return null;
  const y = addDays(today, -1);
  const y2 = addDays(today, -2);
  if (!activeOrFrozen.has(y) && activeOrFrozen.has(y2)) return y;
  return null;
}

/** Thưởng thẻ đóng băng mỗi khi chuỗi chạm bội số của 7. */
export function freezeReward(prevStreak: number, newStreak: number): number {
  return Math.floor(newStreak / 7) > Math.floor(prevStreak / 7) ? 1 : 0;
}
