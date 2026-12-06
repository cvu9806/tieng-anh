import { STAGES } from "../content/stages.ts";

export const DAYS_PER_WEEK = 6;

/** Số giờ còn lại từ đầu chặng `stage` tới hết lộ trình (trừ phần đã học trong chặng hiện tại). */
export function remainingHours(stage: number, doneFractionOfStage = 0) {
  return STAGES.filter((s) => s.id >= stage).reduce((a, s) => a + s.hours, 0) - STAGES[stage].hours * doneFractionOfStage;
}

export function weeksFor(hours: number, minutesPerDay: number) {
  const perWeek = (minutesPerDay * DAYS_PER_WEEK) / 60;
  return Math.ceil(hours / Math.max(0.25, perWeek));
}

export function humanDuration(weeks: number) {
  if (weeks < 9) return `${weeks} tuần`;
  const months = Math.round(weeks / 4.345);
  if (months < 24) return `${months} tháng`;
  const years = Math.round((weeks / 52.18) * 10) / 10;
  return `${String(years).replace(".", ",")} năm`;
}

/** Số phút mỗi ngày cần để đi hết `hours` trong `weeks` tuần. */
export function minutesNeeded(hours: number, weeks: number) {
  return Math.ceil((hours * 60) / Math.max(1, weeks * DAYS_PER_WEEK));
}

/** Chặng mà học xong thì đạt band mục tiêu. */
export function stageForBand(band: number) {
  if (band <= 5) return 3;
  if (band <= 6) return 4;
  if (band <= 6.5) return 5;
  if (band <= 7.5) return 6;
  return 7;
}

export function hoursToTarget(stage: number, targetBand: number, doneFractionOfStage = 0) {
  const last = stageForBand(targetBand);
  if (last < stage) return 0;
  return STAGES.filter((s) => s.id >= stage && s.id <= last).reduce((a, s) => a + s.hours, 0) - STAGES[stage].hours * doneFractionOfStage;
}
