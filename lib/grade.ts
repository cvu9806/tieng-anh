import type { Exercise } from "../content/types.ts";

export type Answer = number | string | null;

export const normalize = (s: string) =>
  s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"]/g, "").replace(/\s+/g, " ").trim();

export function isCorrect(ex: Exercise, ans: Answer): boolean {
  if (ans === null || ans === undefined) return false;
  switch (ex.kind) {
    case "mcq":
    case "listen":
      return Number(ans) === ex.answer;
    case "fill":
      return ex.answers.some((a) => normalize(a) === normalize(String(ans)));
    case "order":
      return normalize(ex.answer) === normalize(String(ans));
  }
}

export function correctText(ex: Exercise): string {
  switch (ex.kind) {
    case "mcq":
    case "listen":
      return ex.options[ex.answer];
    case "fill":
      return ex.answers[0];
    case "order":
      return ex.answer;
  }
}

export function answerText(ex: Exercise, ans: Answer): string {
  if (ans === null || ans === undefined || ans === "") return "(bỏ trống)";
  if (ex.kind === "mcq" || ex.kind === "listen") return ex.options[Number(ans)] ?? String(ans);
  return String(ans);
}

export function gradeAll(exs: Exercise[], answers: Answer[]) {
  const results = exs.map((ex, i) => isCorrect(ex, answers[i] ?? null));
  const correct = results.filter(Boolean).length;
  return { results, correct, total: exs.length, score: exs.length ? correct / exs.length : 0 };
}
