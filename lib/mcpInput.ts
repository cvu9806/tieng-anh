// Kiểm tra dữ liệu Claude gửi vào công cụ save_writing_feedback. Thuần logic, không đụng cơ sở dữ liệu.
import type { WritingFeedback } from "./writingHeuristic.ts";

export class InputError extends Error {}

export type SavedWriting = { promptId: string | null; task: string | null; text: string; feedback: WritingFeedback };

function str(v: unknown, name: string, max: number): string {
  if (typeof v !== "string" || !v.trim()) throw new InputError(`Thiếu ${name}`);
  if (v.length > max) throw new InputError(`${name} dài quá ${max} ký tự`);
  return v.trim();
}

function band(v: unknown, name: string): number {
  if (typeof v !== "number" || v < 0 || v > 9 || v * 2 !== Math.round(v * 2)) throw new InputError(`${name} phải từ 0 đến 9, bước 0.5`);
  return v;
}

export function parseWriting(a: Record<string, unknown>): SavedWriting {
  const promptId = a.prompt_id == null || a.prompt_id === "" ? null : str(a.prompt_id, "prompt_id", 80);
  const task = promptId ? null : str(a.task, "task (đề bài)", 2000);
  const text = str(a.text, "text (bài viết)", 8000);
  const words = text.split(/\s+/).length;
  if (words < 5) throw new InputError("Bài viết quá ngắn, cần ít nhất 5 từ");
  const bandLow = band(a.band_low, "band_low"), bandHigh = band(a.band_high, "band_high");
  if (bandLow > bandHigh) throw new InputError("band_low phải nhỏ hơn hoặc bằng band_high");
  if (!Array.isArray(a.criteria) || a.criteria.length < 1 || a.criteria.length > 6) throw new InputError("criteria cần từ 1 đến 6 mục");
  const criteria = a.criteria.map((c: unknown) => {
    const o = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
    if (typeof o.ok !== "boolean") throw new InputError("Mỗi mục criteria cần ok là true hoặc false");
    return { name: str(o.name, "criteria.name", 80), note: str(o.note, "criteria.note", 600), ok: o.ok };
  });
  if (!Array.isArray(a.suggestions) || a.suggestions.length > 8) throw new InputError("suggestions cần là danh sách tối đa 8 mục");
  const suggestions = a.suggestions.map((s: unknown) => str(s, "suggestions", 600));
  return { promptId, task, text, feedback: { bandLow, bandHigh, words, criteria, suggestions, source: "ai" } };
}
