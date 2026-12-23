import { test } from "node:test";
import assert from "node:assert/strict";
import { SPEAKING_QUESTIONS, WRITING } from "../content/practice.ts";
import { gradeWritingHeuristic } from "../lib/writingHeuristic.ts";
import { speakingHeuristic } from "../lib/speakingFeedback.ts";
import { checkEnglish } from "../lib/textCheck.ts";
import { aiLabel, aiLimits, aiModel, costUsd, leftOf, modelFeatures } from "../lib/aiConfig.ts";
import { buildGradingPrompt } from "../lib/claudePrompt.ts";

test("chấm sơ bộ: bài vô nghĩa đủ số từ không được band cao", () => {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  const mash = Array.from({ length: 264 }, (_, i) =>
    i % 9 === 0 ? ["because", "however", "for example", "and"][(i / 9) % 4] : Array.from({ length: 3 + (i % 5) }, (_, k) => letters[(i * 7 + k * 11 + i * k) % 26]).join(""));
  const junk: Record<string, string> = {
    "gõ bừa kèm từ nối": mash.join(" ") + ".",
    "chép một câu 20 lần": "I like apples because they are good, and I eat them every day. ".repeat(20),
    "tiếng Việt không dấu": "Hom nay toi di lam va gap khach hang. Toi rat thich cong viec nay vi no giup toi hoc duoc nhieu dieu moi. ".repeat(3),
    "lorem": "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  };
  for (const [name, text] of Object.entries(junk)) {
    assert.equal(checkEnglish(text).level, "nonsense", name);
    assert.ok(gradeWritingHeuristic(text, 250).bandHigh <= 2, name);
    assert.ok(speakingHeuristic(text, 60, 2).bandHigh <= 2, name);
  }
});

test("chấm sơ bộ: bài thiếu nhiều từ không được band cao", () => {
  const task2 = WRITING.find((w) => w.id === "w4-task2")!.model!.text;
  const full = gradeWritingHeuristic(task2, 250);
  const half = gradeWritingHeuristic(task2.split(/\s+/).slice(0, 80).join(" "), 250);
  assert.ok(full.bandLow >= 5);
  assert.ok(half.bandHigh <= 3.5);
});

test("chấm sơ bộ: bài thật không bị coi là vô nghĩa", () => {
  for (const w of WRITING) assert.equal(checkEnglish(w.model!.text).level, "ok", w.id);
  for (const q of SPEAKING_QUESTIONS) if (q.sample) assert.equal(checkEnglish(q.sample).level, "ok", q.id);
  // Người mới học: sai ngữ pháp, sai chính tả vẫn được chấm bình thường.
  assert.equal(checkEnglish("Hi everyone I am Lan. I work in company ABC. Every day I go to work 8 hour. My job is sale. I like my job because it have many people. In weekend I go shopping and eat with friend.").level, "ok");
  assert.equal(checkEnglish("Nowaday, many peple think that tecnology make our life beter. In my opinon, I agre with this idea becaus it help us comunicate more eassy.").level, "ok");
  // Viết cụt, thiếu từ nối câu: band thấp nhưng không coi là vô nghĩa.
  assert.equal(checkEnglish("Yesterday I go meeting customer. Customer want price cheap. Boss say no discount. I send email customer. Customer angry, call boss.").level, "weak");
});

test("cấu hình chấm AI: model và hạn mức", () => {
  assert.equal(aiModel({}), "claude-opus-5-5");
  assert.equal(aiModel({ ANTHROPIC_MODEL: " claude-sonnet-5-6 " }), "claude-sonnet-5-6");
  assert.deepEqual(aiLimits({}), { write: 3, speak: 10, totalPerDay: 200 });
  assert.deepEqual(aiLimits({ AI_WRITING_PER_WEEK: "0", AI_SPEAKING_PER_WEEK: "-1", AI_TOTAL_PER_DAY: "nhiều" }), { write: 0, speak: null, totalPerDay: 200 });
  assert.equal(leftOf(3, 5), 0);
  assert.equal(leftOf(null, 5), null);
  assert.deepEqual(modelFeatures("claude-opus-5-5"), { fallbacks: true, effort: true });
  assert.deepEqual(modelFeatures("claude-haiku-5-5"), { fallbacks: false, effort: true });
  assert.deepEqual(modelFeatures("claude-haiku-4-5"), { fallbacks: false, effort: false });
  assert.equal(costUsd("claude-opus-5-5", 2000, 1500), 0.038);
  assert.equal(costUsd("model-la", 1, 1), null);
  assert.match(aiLabel("write", { on: true, left: 2 }), /còn 2 lượt/);
  assert.match(aiLabel("speak", { on: true, left: 0 }), /hết lượt AI/);
  assert.equal(aiLabel("write", { on: false, left: null }), "Chấm sơ bộ");
});

test("lời nhờ chấm để dán vào Claude", () => {
  const w = buildGradingPrompt({ kind: "write", task: "Some people think...", text: "I agree with this idea.", minWords: 250 });
  assert.ok(w.includes("Some people think...") && w.includes("I agree with this idea.") && w.includes("5 từ, đề yêu cầu tối thiểu 250 từ"));
  assert.ok(w.includes("Task Response") && !w.includes("CEFR") && !w.includes("phát âm"));
  assert.ok(buildGradingPrompt({ kind: "write", task: "Introduce yourself", text: "Hi", minWords: 30 }).includes("CEFR"));
  const s = buildGradingPrompt({ kind: "speak", part: 2, task: "Describe a trip", text: "I went to Hue", seconds: 61.4 });
  assert.ok(s.includes("Part 2") && s.includes("61 giây") && s.includes("Đừng chấm phát âm") && !s.includes("Task Response"));
});
