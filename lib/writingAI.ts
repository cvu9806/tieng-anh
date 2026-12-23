import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { WritingFeedback } from "./writingHeuristic";
import type { SpeakingFeedback } from "./speakingFeedback";
import { aiModel, modelFeatures } from "./aiConfig";
import { settle } from "./aiUsage";

/** Gọi Claude một lần, trả về JSON đúng schema. Ghi kết quả và số token vào lượt đã giữ (usageId). null: lỗi, để dùng bộ chấm sơ bộ. */
async function askClaude<T>(usageId: number, system: string, content: string, schema: Record<string, unknown>): Promise<T | "refused" | null> {
  const model = aiModel();
  const f = modelFeatures(model);
  let res: Anthropic.Beta.BetaMessage;
  try {
    // Người học đang chờ trên màn hình: tối đa 90 giây một lần gọi, thử lại một lần.
    const client = new Anthropic({ timeout: 90_000, maxRetries: 1 });
    res = await client.beta.messages.create({
      model,
      max_tokens: 8000, // tính cả phần suy nghĩ của model
      ...(f.fallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      output_config: { ...(f.effort ? { effort: "low" as const } : {}), format: { type: "json_schema", schema } },
      system,
      messages: [{ role: "user", content }],
    });
  } catch (e) {
    settle(usageId, "error");
    if (e instanceof Anthropic.AuthenticationError) console.error("Chấm AI: ANTHROPIC_API_KEY không đúng.");
    else if (e instanceof Anthropic.NotFoundError) console.error(`Chấm AI: không có model "${model}", kiểm tra ANTHROPIC_MODEL.`);
    else if (e instanceof Anthropic.RateLimitError) console.error("Chấm AI: tài khoản API đang bị giới hạn tốc độ.");
    else console.error("Chấm AI lỗi, dùng bộ chấm sơ bộ:", e);
    return null;
  }
  const { input_tokens, output_tokens } = res.usage;
  if (res.stop_reason === "refusal") { settle(usageId, "refused", res.model, input_tokens, output_tokens); return "refused"; }
  const block = res.content.find((b) => b.type === "text");
  if (res.stop_reason === "end_turn" && block?.type === "text") {
    try {
      const parsed = JSON.parse(block.text) as T;
      settle(usageId, "ok", res.model, input_tokens, output_tokens);
      return parsed;
    } catch { /* rơi xuống nhánh "bad" */ }
  }
  settle(usageId, "bad", res.model, input_tokens, output_tokens);
  console.error("Chấm AI: câu trả lời không dùng được, stop_reason =", res.stop_reason);
  return null;
}

/** Chấm Viết bằng Claude. */
export async function gradeWritingAI(usageId: number, task: string, text: string, stage: number): Promise<WritingFeedback | "refused" | null> {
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
  const parsed = await askClaude<Omit<WritingFeedback, "words" | "source">>(usageId,
    "Bạn là giám khảo IELTS Writing, chấm cho người Việt đi làm đang học tiếng Anh. " +
    "Ước lượng band theo khoảng (bandLow–bandHigh, bước 0.5). Chấm 4 tiêu chí: Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. " +
    "Ghi chú (note) và gợi ý (suggestions) viết bằng tiếng Việt, ngắn gọn, nêu lỗi cụ thể kèm câu sửa. Tối đa 4 gợi ý.",
    `Chặng của người học: ${stage}.\nĐề bài: ${task}\n\nBài viết:\n${text}`, schema);
  if (!parsed || parsed === "refused") return parsed;
  return { ...parsed, words: text.trim().split(/\s+/).length, source: "ai" };
}

const PART_NOTE = {
  1: "Part 1 là câu hỏi về bản thân, câu trả lời tốt dài 2–3 câu.",
  2: "Part 2 là thẻ đề, thí sinh nói 1–2 phút và nên đi qua đủ các gợi ý trên thẻ.",
  3: "Part 3 là câu hỏi thảo luận trừu tượng, chấm khả năng lập luận, so sánh, suy đoán.",
} as const;

/** Nhận xét câu trả lời Speaking Part 1/2/3 (dựa trên bản ghi lời nói, không chấm phát âm). */
export async function gradeSpeakingAI(usageId: number, question: string, transcript: string, seconds: number | null, part: 1 | 2 | 3 = 1): Promise<SpeakingFeedback | "refused" | null> {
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
  const parsed = await askClaude<Omit<SpeakingFeedback, "words" | "wpm" | "source">>(usageId,
    `Bạn là giám khảo IELTS Speaking, nhận xét câu trả lời Part ${part} của người Việt đi làm. Bạn chỉ có bản ghi chữ do máy nhận dạng (có thể sai vài từ), nên KHÔNG chấm phát âm. ${PART_NOTE[part]} ` +
    "Chấm Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, ước lượng band theo khoảng (bước 0.5). " +
    "points: 3 tiêu chí, note bằng tiếng Việt, ngắn. suggestions: tối đa 3 gợi ý tiếng Việt, cụ thể. better: một câu trả lời mẫu tiếng Anh (Part 1: 2–3 câu, Part 2: khoảng 180 từ, Part 3: 4–6 câu), giữ ý của người học, ở mức cao hơn khoảng 1 band.",
    `Câu hỏi: ${question}\nThời gian nói: ${seconds ?? "?"} giây\nBản ghi: ${transcript}`, schema);
  if (!parsed || parsed === "refused") return parsed;
  const words = transcript.trim().split(/\s+/).length;
  return { ...parsed, words, wpm: seconds ? Math.round((words / seconds) * 60) : null, source: "ai" };
}
