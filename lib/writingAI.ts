import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { WritingFeedback } from "./writingHeuristic";
import type { SpeakingFeedback } from "./speakingFeedback";

/** Chấm Viết bằng Claude khi có ANTHROPIC_API_KEY. Trả về null nếu không bật hoặc lỗi, để dùng bộ chấm sơ bộ. */
export async function gradeWritingAI(task: string, text: string, stage: number): Promise<WritingFeedback | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["bandLow", "bandHigh", "criteria", "suggestions"],
    properties: {
      bandLow: { type: "number" },
      bandHigh: { type: "number" },
      criteria: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "note", "ok"],
          properties: { name: { type: "string" }, note: { type: "string" }, ok: { type: "boolean" } },
        },
      },
      suggestions: { type: "array", items: { type: "string" } },
    },
  };
  try {
    const res = await client.beta.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system:
        "Bạn là giám khảo IELTS Writing, chấm cho người Việt đi làm đang học tiếng Anh. " +
        "Ước lượng band theo khoảng (bandLow–bandHigh, bước 0.5). Chấm 4 tiêu chí: Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. " +
        "Ghi chú (note) và gợi ý (suggestions) viết bằng tiếng Việt, ngắn gọn, nêu lỗi cụ thể kèm câu sửa. Tối đa 4 gợi ý.",
      messages: [
        { role: "user", content: `Chặng của người học: ${stage}.\nĐề bài: ${task}\n\nBài viết:\n${text}` },
      ],
    } as Parameters<typeof client.beta.messages.create>[0] & { stream?: false });
    if (res.stop_reason === "refusal") return null;
    const block = res.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") return null;
    const parsed = JSON.parse(block.text) as Omit<WritingFeedback, "words" | "source">;
    return { ...parsed, words: text.trim().split(/\s+/).length, source: "ai" };
  } catch (e) {
    console.error("Chấm Viết bằng AI lỗi, dùng bộ chấm sơ bộ:", e);
    return null;
  }
}

const PART_NOTE = {
  1: "Part 1 là câu hỏi về bản thân, câu trả lời tốt dài 2–3 câu.",
  2: "Part 2 là thẻ đề, thí sinh nói 1–2 phút và nên đi qua đủ các gợi ý trên thẻ.",
  3: "Part 3 là câu hỏi thảo luận trừu tượng, chấm khả năng lập luận, so sánh, suy đoán.",
} as const;

/** Nhận xét câu trả lời Speaking Part 1/2/3 (dựa trên bản ghi lời nói, không chấm phát âm). */
export async function gradeSpeakingAI(question: string, transcript: string, seconds: number | null, part: 1 | 2 | 3 = 1): Promise<SpeakingFeedback | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic();
  const schema = {
    type: "object",
    additionalProperties: false,
    required: ["bandLow", "bandHigh", "points", "suggestions", "better"],
    properties: {
      bandLow: { type: "number" },
      bandHigh: { type: "number" },
      points: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "note", "ok"],
          properties: { name: { type: "string" }, note: { type: "string" }, ok: { type: "boolean" } },
        },
      },
      suggestions: { type: "array", items: { type: "string" } },
      better: { type: "string" },
    },
  };
  try {
    const res = await client.beta.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
      max_tokens: 3000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema } },
      system:
        `Bạn là giám khảo IELTS Speaking, nhận xét câu trả lời Part ${part} của người Việt đi làm. Bạn chỉ có bản ghi chữ do máy nhận dạng (có thể sai vài từ), nên KHÔNG chấm phát âm. ${PART_NOTE[part]} ` +
        "Chấm Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, ước lượng band theo khoảng (bước 0.5). " +
        "points: 3 tiêu chí, note bằng tiếng Việt, ngắn. suggestions: tối đa 3 gợi ý tiếng Việt, cụ thể. better: một câu trả lời mẫu tiếng Anh (Part 1: 2–3 câu, Part 2: khoảng 180 từ, Part 3: 4–6 câu), giữ ý của người học, ở mức cao hơn khoảng 1 band.",
      messages: [{ role: "user", content: `Câu hỏi: ${question}\nThời gian nói: ${seconds ?? "?"} giây\nBản ghi: ${transcript}` }],
    } as Parameters<typeof client.beta.messages.create>[0] & { stream?: false });
    if (res.stop_reason === "refusal") return null;
    const block = res.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") return null;
    const parsed = JSON.parse(block.text) as Omit<SpeakingFeedback, "words" | "wpm" | "source">;
    const words = transcript.trim().split(/\s+/).length;
    return { ...parsed, words, wpm: seconds ? Math.round((words / seconds) * 60) : null, source: "ai" };
  } catch (e) {
    console.error("Nhận xét Speaking bằng AI lỗi, dùng bản sơ bộ:", e);
    return null;
  }
}
