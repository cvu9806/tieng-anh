// Chọn bài Đọc/Nghe cho kế hoạch hôm nay và tính độ chính xác theo dạng câu.
// Nguyên tắc: xen kẽ Đọc và Nghe theo ngày; ưu tiên bài đúng chặng chưa làm; nếu có dạng câu yếu
// (đúng dưới 70% sau ít nhất 4 câu) thì chọn bài có dạng đó để luyện có chủ đích.
export type TypeStat = { type: string; right: number; total: number };
export type SkillItem = { id: string; stage: number; titleVi: string; minutes: number; types: string[] };
export type SkillPick = { kind: "read" | "listen"; id: string; title: string; minutes: number; reason: string; weakType?: string };

export const WEAK_RATE = 0.7;
export const WEAK_MIN = 4;

/** Gộp chi tiết các lượt làm ([dạng, đúng?][]) thành thống kê theo dạng, sắp yếu nhất trước. */
export function typeStats(details: [string, boolean][][]): TypeStat[] {
  const m = new Map<string, TypeStat>();
  for (const d of details) for (const [type, ok] of d) {
    const s = m.get(type) ?? { type, right: 0, total: 0 };
    s.total++; if (ok) s.right++;
    m.set(type, s);
  }
  return [...m.values()].sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total);
}

export function weakestType(stats: TypeStat[]): TypeStat | null {
  const w = stats.find((s) => s.total >= WEAK_MIN && s.right / s.total < WEAK_RATE);
  return w ?? null;
}

/** Chọn một bài: đúng chặng (hoặc thấp hơn gần nhất), chưa làm trước, có dạng yếu thì ưu tiên. */
export function pickItem(items: SkillItem[], stage: number, best: Record<string, { best: number; total: number }>, weak: string | null): SkillItem | null {
  const pool = items.filter((x) => x.stage <= stage);
  if (!pool.length) return null;
  const score = (x: SkillItem) => {
    const b = best[x.id];
    let s = 0;
    if (!b) s += 100; // chưa làm
    else s += Math.round((1 - b.best / Math.max(1, b.total)) * 50); // làm chưa tốt
    s -= (stage - x.stage) * 15; // càng gần chặng hiện tại càng tốt
    if (weak && x.types.includes(weak)) s += 40;
    return s;
  };
  return [...pool].sort((a, b) => score(b) - score(a) || b.stage - a.stage)[0];
}

/** Ngày chẵn ưu tiên Đọc, ngày lẻ ưu tiên Nghe (dayNum = số ngày kể từ 1970). */
export function pickSkill(o: {
  stage: number; dayNum: number;
  reading: SkillItem[]; listening: SkillItem[];
  best: Record<string, { best: number; total: number }>;
  readStats: TypeStat[]; listenStats: TypeStat[];
}): SkillPick | null {
  const order: ("read" | "listen")[] = o.dayNum % 2 === 0 ? ["read", "listen"] : ["listen", "read"];
  for (const kind of order) {
    const weak = weakestType(kind === "read" ? o.readStats : o.listenStats);
    const it = pickItem(kind === "read" ? o.reading : o.listening, o.stage, o.best, weak?.type ?? null);
    if (!it) continue;
    const useWeak = weak && it.types.includes(weak.type) ? weak.type : undefined;
    return {
      kind, id: it.id, title: it.titleVi, minutes: it.minutes, weakType: useWeak,
      reason: useWeak ? "luyện dạng câu bạn hay sai" : o.best[it.id] ? "làm lại để cải thiện điểm" : "bài mới hợp chặng",
    };
  }
  return null;
}
