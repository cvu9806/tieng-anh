// Cấu hình chấm bài bằng Claude qua API: model, hạn mức, ước tính chi phí. Thuần logic, không đụng cơ sở dữ liệu.
export type AiKind = "write" | "speak";
type Env = Record<string, string | undefined>;

export const DEFAULT_MODEL = "claude-opus-5-5";

export function aiModel(env: Env = process.env): string {
  return env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL;
}

/** Tham số tùy model: Haiku không có fallback phía máy chủ, Haiku 4.5 và Sonnet 4.5 không nhận effort. */
export function modelFeatures(model: string) {
  return {
    fallbacks: /^claude-(opus-5(-[56])?|sonnet-5-[56]|fable-5-[12])$/.test(model),
    effort: !/^claude-(haiku|sonnet)-4-5/.test(model),
  };
}

/** Giới hạn: bỏ trống là mặc định, 0 là không chấm bằng AI, -1 là không giới hạn (null). */
function limit(v: string | undefined, fallback: number): number | null {
  const n = v?.trim() ? Number(v) : NaN;
  if (!Number.isInteger(n) || n < -1) return fallback;
  return n === -1 ? null : n;
}

export type AiLimits = { write: number | null; speak: number | null; totalPerDay: number | null };

export function aiLimits(env: Env = process.env): AiLimits {
  return {
    write: limit(env.AI_WRITING_PER_WEEK, 3),
    speak: limit(env.AI_SPEAKING_PER_WEEK, 10),
    totalPerDay: limit(env.AI_TOTAL_PER_DAY, 200),
  };
}

export type AiStatus = { on: boolean; left: number | null };

/** Số lượt còn lại của một người; null là không giới hạn. */
export function leftOf(max: number | null, used: number): number | null {
  return max === null ? null : Math.max(0, max - used);
}

export function aiLabel(kind: AiKind, s: AiStatus): string {
  const verb = kind === "write" ? "Chấm" : "Nhận xét";
  if (!s.on) return `${verb} sơ bộ`;
  if (s.left === null) return `${verb} bằng AI`;
  return s.left > 0 ? `${verb} bằng AI · còn ${s.left} lượt tuần này` : `${verb} sơ bộ · hết lượt AI tuần này`;
}

// USD cho 1 triệu token (vào, ra), giá API ngày 2026-12-10. Model lạ thì không ước tính.
const PRICES: Record<string, [number, number]> = {
  "claude-fable-5-2": [8, 40],
  "claude-opus-5-6": [4, 20], "claude-opus-5-5": [4, 20], "claude-opus-5": [5, 25], "claude-opus-4-8": [5, 25],
  "claude-sonnet-5-6": [2, 10], "claude-sonnet-5-5": [2, 10], "claude-sonnet-5": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5], "claude-haiku-4-5": [1, 5],
};

export function costUsd(model: string, input: number, output: number): number | null {
  const p = PRICES[model];
  return p ? (input * p[0] + output * p[1]) / 1_000_000 : null;
}
