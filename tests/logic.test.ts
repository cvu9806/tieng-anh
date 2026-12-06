import { test } from "node:test";
import assert from "node:assert/strict";
import { isCorrect, gradeAll, normalize } from "../lib/grade.ts";
import { nextItem, placeStage, MAX_QUESTIONS } from "../lib/placement.ts";
import { schedule } from "../lib/srs.ts";
import { computeStreak, addDays } from "../lib/dates.ts";
import { compareSpeech } from "../lib/speechScore.ts";
import { gradeWritingHeuristic } from "../lib/writingHeuristic.ts";
import { PLACEMENT } from "../content/placement.ts";
import { LESSONS } from "../content/lessons.ts";
import { STAGE_TESTS } from "../content/stageTests.ts";
import type { Exercise } from "../content/types.ts";

test("chấm đáp án các dạng bài", () => {
  assert.equal(isCorrect({ kind: "mcq", prompt: "", options: ["a", "b"], answer: 1, explain: "" }, 1), true);
  assert.equal(isCorrect({ kind: "fill", prompt: "", answers: ["doesn't", "does not"], explain: "" }, " Doesn’t "), true);
  assert.equal(isCorrect({ kind: "order", prompt: "", words: [], answer: "He is an accountant", explain: "" }, "he is an accountant."), true);
  assert.equal(isCorrect({ kind: "mcq", prompt: "", options: ["a"], answer: 0, explain: "" }, null), false);
  assert.equal(normalize("  I'm   OK! "), "i'm ok");
});

test("mọi bài tập trong nội dung đều có đáp án hợp lệ", () => {
  const all: Exercise[] = [...LESSONS.flatMap((l) => l.exercises), ...Object.values(STAGE_TESTS).flat(), ...PLACEMENT];
  for (const ex of all) {
    if (ex.kind === "mcq" || ex.kind === "listen") assert.ok(ex.answer >= 0 && ex.answer < ex.options.length, JSON.stringify(ex));
    if (ex.kind === "order") {
      // các từ ghép lại phải ra đúng câu đáp án (bỏ qua dấu câu, hoa thường)
      const sorted = (s: string) => normalize(s).split(" ").sort().join(" ");
      assert.equal(sorted(ex.words.join(" ")), sorted(ex.answer), ex.answer);
    }
    if (ex.kind === "fill") assert.ok(ex.answers.length > 0);
  }
  const ids = LESSONS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length, "id bài học trùng");
});

test("xếp chặng: làm đúng hết lên cao, sai hết về 0", () => {
  const run = (start: number, correctFn: (lvl: number) => boolean) => {
    const h: { index: number; correct: boolean }[] = [];
    for (;;) {
      const nx = nextItem(PLACEMENT, start, h);
      if (nx === null) break;
      h.push({ index: nx, correct: correctFn(PLACEMENT[nx].level) });
    }
    return { h, r: placeStage(PLACEMENT, h) };
  };
  const top = run(2, () => true);
  assert.equal(top.h.length, MAX_QUESTIONS);
  assert.equal(top.r.stage, 7);
  assert.equal(run(2, () => false).r.stage, 0);
  const mid = run(1, (l) => l <= 3);
  assert.ok(mid.r.stage >= 2 && mid.r.stage <= 3, `mid=${mid.r.stage}`);
  // nghe yếu kéo trần xuống
  const h = [{ index: PLACEMENT.findIndex((x) => x.level === 6 && x.skill === "vocab"), correct: true },
    { index: PLACEMENT.findIndex((x) => x.level === 6 && x.skill === "grammar"), correct: true },
    { index: PLACEMENT.findIndex((x) => x.level === 2 && x.skill === "listening"), correct: false },
    { index: PLACEMENT.findIndex((x) => x.level === 1 && x.skill === "listening"), correct: true }];
  assert.equal(placeStage(PLACEMENT, h).stage, 2);
});

test("ôn tập ngắt quãng", () => {
  const c0 = { ease: 2.5, interval: 0, reps: 0, lapses: 0 };
  const g1 = schedule(c0, "good");
  assert.equal(g1.dueInDays, 1);
  const g2 = schedule(g1, "good");
  assert.equal(g2.dueInDays, 4);
  const g3 = schedule(g2, "good");
  assert.equal(g3.dueInDays, 10);
  const again = schedule(g3, "again");
  assert.equal(again.dueInDays, 0);
  assert.equal(again.lapses, 1);
});

test("chuỗi ngày học", () => {
  const today = "2026-12-06";
  assert.deepEqual(computeStreak([today, addDays(today, -1), addDays(today, -2)], today), { streak: 3, doneToday: true });
  assert.deepEqual(computeStreak([addDays(today, -1), addDays(today, -2)], today), { streak: 2, doneToday: false });
  assert.deepEqual(computeStreak([addDays(today, -2)], today), { streak: 0, doneToday: false });
});

test("so khớp lời nói", () => {
  const r = compareSpeech("I'm working on the sales report.", "I'm working on sales report");
  assert.equal(r.words.find((w) => w.w === "the")?.ok, false);
  assert.ok(r.score > 0.8 && r.score < 1);
  assert.equal(compareSpeech("Hello there", "hello there").score, 1);
});

test("chấm viết sơ bộ cho khoảng band hợp lệ", () => {
  const short = gradeWritingHeuristic("i work", 30);
  assert.ok(short.bandLow >= 2 && short.bandHigh <= 6.5 && short.bandLow < short.bandHigh);
  const good = gradeWritingHeuristic(
    "Hi everyone, I'm Lan and I work in marketing. I usually start work at eight thirty because I like quiet mornings. However, on Fridays I work from home, so please message me on Teams. In addition, I always check the sales report before lunch. For example, yesterday I found an error and fixed it quickly. Finally, I am happy to join this friendly team and I hope we can learn from each other.", 30);
  assert.ok(good.bandLow > short.bandLow);
});

import { speakingHeuristic } from "../lib/speakingFeedback.ts";
import { humanDuration, weeksFor, hoursToTarget, remainingHours, stageForBand } from "../lib/plan.ts";

test("nhận xét Speaking sơ bộ", () => {
  const poor = speakingHeuristic("yes", 2);
  const good = speakingHeuristic("Yes, definitely. I really enjoy my job because every day is different. For example, last week I organised a product launch for a new client in Hanoi.", 12);
  assert.ok(good.bandLow > poor.bandLow);
  assert.ok(good.points.find((p) => p.name === "Có lý do")?.ok);
});

test("ước tính thời gian lộ trình", () => {
  assert.equal(remainingHours(0), 1200);
  assert.equal(weeksFor(90, 15), 60); // 1,5 giờ/tuần
  assert.equal(stageForBand(6.5), 5);
  assert.equal(hoursToTarget(4, 6.5), 380);
  assert.equal(hoursToTarget(6, 6.0), 0);
  assert.equal(humanDuration(4), "4 tuần");
  assert.equal(humanDuration(26), "6 tháng");
  assert.equal(humanDuration(156), "3 năm");
});
