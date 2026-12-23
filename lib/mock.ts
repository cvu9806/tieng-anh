// Quy đổi điểm thi thử ra band IELTS (logic thuần, có test).

// Bảng quy đổi Listening/Reading Academic trên thang 40 câu (gần đúng với bảng công bố phổ biến).
const TABLE: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0],
];

/** Đổi tỉ lệ đúng sang band theo thang 40 câu. Đề rút gọn nên chỉ là ước tính. */
export function bandFromRatio(correct: number, total: number): number {
  if (total <= 0) return 0;
  const raw = Math.round((correct / total) * 40);
  for (const [min, band] of TABLE) if (raw >= min) return band;
  return 0;
}

/** Làm tròn kiểu IELTS: .25 lên .5, .75 lên số nguyên kế tiếp. */
export function roundIelts(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  return d < 0.25 ? f : d < 0.75 ? f + 0.5 : f + 1;
}

/** Band của một khoảng ước tính (vd 6.0–6.5): lấy giữa rồi làm tròn xuống bước 0.5 cho thận trọng. */
export function bandOfRange(low: number, high: number): number {
  return Math.floor(((low + high) / 2) * 2) / 2;
}

export type MockScores = { listening: number | null; reading: number | null; writing: number | null; speaking: number | null };

/** Band tổng = trung bình 4 kỹ năng, làm tròn kiểu IELTS. Thiếu kỹ năng nào thì chưa có band tổng. */
export function overallBand(s: MockScores): number | null {
  const xs = [s.listening, s.reading, s.writing, s.speaking];
  if (xs.some((x) => x === null)) return null;
  return roundIelts((xs as number[]).reduce((a, b) => a + b, 0) / 4);
}

/** Khoảng band để hiển thị từ một lượt thi thử. Đề rút gọn ít câu nên sai số khoảng nửa band mỗi phía. */
export function mockBandRange(overall: number): { low: number; high: number } {
  return { low: Math.max(0, overall - 0.5), high: Math.min(9, overall + 0.5) };
}

/** Kỹ năng yếu nhất, để gợi ý luyện tiếp. */
export function weakestSkill(s: MockScores): keyof MockScores | null {
  let best: keyof MockScores | null = null;
  for (const k of ["listening", "reading", "writing", "speaking"] as const) {
    const v = s[k];
    if (v === null) continue;
    if (best === null || v < (s[best] as number)) best = k;
  }
  return best;
}
