import "server-only";
import type { User } from "./auth";
import { aiStatus, reserve } from "./aiUsage";
import { gradeSpeakingAI, gradeWritingAI } from "./writingAI";
import { gradeWritingHeuristic, type WritingFeedback } from "./writingHeuristic";
import { speakingHeuristic, type SpeakingFeedback } from "./speakingFeedback";
import { checkEnglish } from "./textCheck";
import type { AiKind } from "./aiConfig";

const NOTICE = {
  user: "Bạn đã dùng hết lượt chấm AI tuần này, thứ Hai có lượt mới. Bài này được chấm sơ bộ.",
  total: "Hôm nay hệ thống đã hết lượt chấm AI, mai có lại. Bài này được chấm sơ bộ.",
  failed: "AI chưa chấm được lần này nên không trừ lượt của bạn. Bài này được chấm sơ bộ.",
  refused: "AI từ chối chấm nội dung này. Bài được chấm sơ bộ.",
  nonsense: "Bài chưa đọc được như tiếng Anh nên không gửi cho AI, lượt chấm của bạn vẫn còn.",
};

/** Chấm bằng AI nếu còn lượt, không thì chấm sơ bộ và nói rõ lý do cho người học. */
async function grade<T extends WritingFeedback | SpeakingFeedback>(u: User, kind: AiKind, text: string, ai: (usageId: number) => Promise<T | "refused" | null>, basic: () => T): Promise<T> {
  const done = (fb: T, notice?: string): T => {
    const s = aiStatus(u, kind);
    return { ...fb, ...(notice ? { notice } : {}), ...(s.on ? { aiLeft: s.left } : {}) };
  };
  if (!aiStatus(u, kind).on) return basic();
  if (checkEnglish(text).level === "nonsense") return done(basic(), NOTICE.nonsense);
  const r = reserve(u, kind);
  if ("blocked" in r) return done(basic(), r.blocked === "off" ? undefined : NOTICE[r.blocked]);
  const fb = await ai(r.id);
  if (fb === "refused") return done(basic(), NOTICE.refused);
  return fb ? done(fb) : done(basic(), NOTICE.failed);
}

export function gradeWriting(u: User, task: string, text: string, minWords: number): Promise<WritingFeedback> {
  return grade<WritingFeedback>(u, "write", text, (id) => gradeWritingAI(id, task, text, u.stage ?? 0), () => gradeWritingHeuristic(text, minWords));
}

export function gradeSpeaking(u: User, question: string, transcript: string, seconds: number | null, part: 1 | 2 | 3): Promise<SpeakingFeedback> {
  return grade<SpeakingFeedback>(u, "speak", transcript, (id) => gradeSpeakingAI(id, question, transcript, seconds, part), () => speakingHeuristic(transcript, seconds, part));
}
