import "server-only";
import type { User } from "./auth";
import { all, one, run } from "./db";
import { todayPlan } from "./todayPlan";
import { countDueMistakes, exercisesOf, logDaily, openMistakes, recordActivity, sourceTitle } from "./learning";
import { errorSummary, mistakeTypesById } from "./errorLog";
import { ERROR_TYPES, type ErrorType } from "./errorTypes";
import { correctText } from "./grade";
import { dayOf } from "./dates";
import { unlockAll } from "./admin";
import { WRITING } from "@/content/practice";
import { InputError, parseWriting } from "./mcpInput";
import { toolText, type ToolResult } from "@/mcp/core.mjs";

/** Chạy một công cụ MCP cho người dùng đã xác thực. `base` là địa chỉ app để tạo link. */
export function callMcpTool(u: User, name: string, args: Record<string, unknown>, base: string): ToolResult {
  if (u.minutes_per_day == null || u.stage == null) {
    return toolText(`Người dùng chưa đặt mục tiêu hoặc chưa làm bài xếp chặng. Nhờ họ mở ${base}/today để làm trước.`, true);
  }
  try {
    const data = TOOL_FNS[name](u, args, base);
    return toolText(JSON.stringify(data, null, 1));
  } catch (e) {
    if (e instanceof InputError) return toolText(e.message, true);
    throw e;
  }
}

const TOOL_FNS: Record<string, (u: User, args: Record<string, unknown>, base: string) => unknown> = {
  get_today_plan: (u, _a, base) => {
    const t = todayPlan(u);
    const link = (p: string) => base + p;
    return {
      name: u.name, today: dayOf(), stage: t.stage.name, target_band: u.target_band, exam_date: u.exam_date,
      minutes_done: t.act.minutes, minutes_goal: t.goal, streak_days: t.streak,
      week: { days_studied: t.week.days, days_goal: 6, minutes: t.week.minutes },
      weekly_submission: { submitted: !!t.out, days_left: t.outLeft, url: link("/week") },
      plan: t.plan.map((p) => ({ task: p.label, detail: p.detail, minutes: p.minutes, done: p.done, url: link(p.href) })),
      open_app: link("/today"),
    };
  },

  get_mistakes: (u, a, base) => {
    const limit = Math.min(30, Math.max(1, Math.trunc(Number(a.limit)) || 10));
    const today = dayOf();
    const types = mistakeTypesById(u.id);
    const rows = openMistakes(u.id, 1000)
      .filter((m) => (!a.type || types.get(m.id) === a.type) && (!a.due_only || m.due <= today))
      .flatMap((m) => {
        const ex = exercisesOf(m.source)[m.ex_index];
        return ex ? [{ m, ex }] : [];
      });
    return {
      due_today: countDueMistakes(u.id),
      matching: rows.length,
      top_error_types: errorSummary(u.id).slice(0, 4).map((s) => ({
        type: s.type, name: ERROR_TYPES[s.type].name, last_4_weeks: s.total, not_fixed: s.open, tip: ERROR_TYPES[s.type].tip,
      })),
      mistakes: rows.slice(0, limit).map(({ m, ex }) => ({
        type: types.get(m.id) ?? null,
        type_name: types.has(m.id) ? ERROR_TYPES[types.get(m.id) as ErrorType].name : null,
        from: sourceTitle(m.source),
        question: ex.prompt,
        ...(ex.kind === "listen" ? { audio_script: ex.audio } : {}),
        ...(ex.kind === "mcq" || ex.kind === "listen" ? { options: ex.options } : {}),
        their_answer: m.user_answer, correct_answer: correctText(ex), explain: ex.explain,
        times_wrong: m.times, due: m.due,
      })),
      practice_in_app: `${base}/mistakes`,
    };
  },

  get_writing_tasks: (u, a, base) => {
    const limit = Math.min(20, Math.max(1, Math.trunc(Number(a.limit)) || 6));
    const st = u.stage ?? 0;
    const free = unlockAll(u);
    const done = new Set(all<{ prompt_id: string }>("SELECT DISTINCT prompt_id FROM writings WHERE user_id = ?", u.id).map((r) => r.prompt_id));
    // Đề đúng chặng và chưa làm lên trước; chặng cao hơn xuống cuối.
    const list = WRITING.filter((w) => free || w.stage <= Math.max(2, st) || w.stage === 4)
      .sort((x, y) => Number(x.stage > st) - Number(y.stage > st) || Number(done.has(x.id)) - Number(done.has(y.id)) || Math.abs(x.stage - st) - Math.abs(y.stage - st));
    return {
      stage: st,
      tasks: list.slice(0, limit).map((w) => ({ prompt_id: w.id, stage: w.stage, title: w.title, task: w.task, min_words: w.minWords, tips: w.tips, done: done.has(w.id) })),
      note: "Bài ở chặng 0 đến 3 là bài ngắn để luyện, đừng trừ điểm vì ngắn hơn bài thi IELTS nếu đã đủ min_words.",
      write_in_app: `${base}/practice/writing`,
    };
  },

  save_writing_feedback: (u, a, base) => {
    const w = parseWriting(a);
    const prompt = w.promptId ? WRITING.find((x) => x.id === w.promptId) : null;
    if (w.promptId && !prompt) throw new InputError(`Không có đề "${w.promptId}". Lấy mã đề từ get_writing_tasks, hoặc bỏ prompt_id và gửi task.`);
    const promptId = prompt?.id ?? "claude";
    const feedback = JSON.stringify({ ...w.feedback, via: "claude", ...(w.task ? { task: w.task } : {}) });
    const url = `${base}/practice/writing/history`;
    // Cùng một bài (cùng đề, cùng chữ) thì cập nhật nhận xét, không cộng điểm lần nữa.
    const old = one<{ id: number }>("SELECT id FROM writings WHERE user_id = ? AND prompt_id = ? AND text = ?", u.id, promptId, w.text);
    if (old) {
      run("UPDATE writings SET band_low = ?, band_high = ?, feedback = ? WHERE id = ?", w.feedback.bandLow, w.feedback.bandHigh, feedback, old.id);
      return { saved: true, updated_existing: true, words: w.feedback.words, url };
    }
    run("INSERT INTO writings (user_id, prompt_id, text, band_low, band_high, feedback) VALUES (?, ?, ?, ?, ?, ?)",
      u.id, promptId, w.text, w.feedback.bandLow, w.feedback.bandHigh, feedback);
    logDaily(u.id, "write");
    recordActivity(u.id, 25, 15);
    return { saved: true, updated_existing: false, words: w.feedback.words, ...(prompt ? { min_words: prompt.minWords } : {}), url };
  },
};
