import type { VocabTopic } from "../content/topics.ts";

// Kiểm tra nhanh một chủ đề: nhận diện trước (chọn nghĩa), nhớ lại sau (tự gõ từ tiếng Anh).
// Nhớ lại khó hơn nhận diện nhưng giúp nhớ lâu hơn (retrieval practice), nên đặt ở cuối.
export type TopicQ =
  | { kind: "meaning"; word: number; prompt: string; options: string[]; answer: number }
  | { kind: "recall"; word: number; prompt: string; hint: string; answer: string }
  | { kind: "pick"; word: number; prompt: string; options: string[]; answer: number }; // mẫu câu: chọn câu tiếng Anh hợp nghĩa

export const QUIZ_MEANING = 5;
export const QUIZ_RECALL = 3;

function shuffle<T>(a: T[], rand: () => number): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

/** Gợi ý chữ cái đầu và số chữ: "s _ _ _ _ _" cho "salary". */
export function hintOf(en: string) {
  return en.split(" ").map((w) => w[0] + " _".repeat(Math.max(0, w.length - 1))).join("   ");
}

export function buildTopicQuiz(t: VocabTopic, rand: () => number = Math.random, mode: "word" | "phrase" = "word"): TopicQ[] {
  const order = shuffle(t.words.map((_, i) => i), rand);
  const meaning = order.slice(0, QUIZ_MEANING).map((w): TopicQ => {
    const others = shuffle(t.words.map((_, i) => i).filter((i) => i !== w), rand).slice(0, 3);
    const opts = shuffle([w, ...others], rand);
    return { kind: "meaning", word: w, prompt: t.words[w].en, options: opts.map((i) => t.words[i].vi), answer: opts.indexOf(w) };
  });
  const tail = order.slice(QUIZ_MEANING, QUIZ_MEANING + QUIZ_RECALL);
  // Mẫu câu dài: không gõ lại cả câu mà chọn đúng câu tiếng Anh cho tình huống (chiều Việt → Anh).
  const recall = mode === "phrase"
    ? tail.map((w): TopicQ => {
      const others = shuffle(t.words.map((_, i) => i).filter((i) => i !== w), rand).slice(0, 3);
      const opts = shuffle([w, ...others], rand);
      return { kind: "pick", word: w, prompt: t.words[w].vi, options: opts.map((i) => t.words[i].en), answer: opts.indexOf(w) };
    })
    : tail.map((w): TopicQ => ({ kind: "recall", word: w, prompt: t.words[w].vi, hint: hintOf(t.words[w].en), answer: t.words[w].en }));
  return [...meaning, ...recall];
}
