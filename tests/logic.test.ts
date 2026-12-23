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
  // Part 2 cần dài hơn nhiều: câu trả lời Part 1 tốt vẫn bị nhắc thiếu độ dài.
  const p2 = speakingHeuristic("Yes, definitely. I really enjoy my job because every day is different. For example, last week I organised a product launch for a new client in Hanoi.", 12, 2);
  assert.equal(p2.points.find((p) => p.name === "Độ dài")?.ok, false);
  assert.ok(p2.suggestions.some((x) => x.includes("thẻ đề")));
  const p3 = speakingHeuristic("I think it is mainly about money, because companies rarely give big raises, so switching is the fastest way to earn more. For example, many engineers in Hanoi move every two years. Whereas our parents stayed in one company for life, young people today value growth. That said, this might change if firms offer better benefits in the long run.", 25, 3);
  assert.ok(p3.points.find((p) => p.name === "Câu phức, so sánh")?.ok);
  assert.ok(p3.bandLow > 5.5 && p3.bandHigh <= 7);
});

import { SPEAKING, SPEAKING_QUESTIONS, WRITING } from "../content/practice.ts";
import { STAGE_TESTS as ST } from "../content/stageTests.ts";
import { LESSONS as LS } from "../content/lessons.ts";

test("nội dung phủ đủ 8 chặng", () => {
  for (let st = 0; st <= 7; st++) {
    assert.ok(LS.some((l) => l.stage === st), `chặng ${st} có bài học`);
    assert.ok((ST[st] ?? []).length >= 8, `chặng ${st} có kiểm tra cuối chặng`);
    assert.ok((SPEAKING[st] ?? []).length > 0, `chặng ${st} có câu Nói mẫu`);
  }
  for (const st of [5, 6, 7]) assert.ok(WRITING.some((w) => w.stage === st), `chặng ${st} có đề Viết`);
  const ids = SPEAKING_QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const part of [1, 2, 3]) assert.ok(SPEAKING_QUESTIONS.some((q) => q.part === part));
  assert.ok(SPEAKING_QUESTIONS.filter((q) => q.part === 2).every((q) => (q.cue ?? []).length >= 3));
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

import { nextMistake } from "../lib/mistakeSrs.ts";
import { dayToFreeze, freezeReward } from "../lib/freeze.ts";
import { buildPlan } from "../lib/dailyPlan.ts";
import { earned } from "../lib/achievements.ts";

test("lịch ôn lỗi", () => {
  const w = nextMistake({ correctStreak: 1 }, false);
  assert.deepEqual([w.correctStreak, w.dueInDays, w.resolved], [0, 1, false]);
  const c1 = nextMistake({ correctStreak: 0 }, true);
  assert.deepEqual([c1.correctStreak, c1.dueInDays, c1.resolved], [1, 3, false]);
  const c2 = nextMistake({ correctStreak: 1 }, true);
  assert.deepEqual([c2.correctStreak, c2.dueInDays, c2.resolved], [2, 7, false]); // bậc 1 → 3 → 7 ngày
  assert.equal(nextMistake({ correctStreak: 2 }, true).resolved, true);
});

test("thẻ đóng băng chuỗi", () => {
  const t = "2026-12-07";
  assert.equal(dayToFreeze(new Set(["2026-12-05"]), t, 1), "2026-12-06");
  assert.equal(dayToFreeze(new Set(["2026-12-05"]), t, 0), null);
  assert.equal(dayToFreeze(new Set(["2026-12-06"]), t, 1), null);
  assert.equal(dayToFreeze(new Set(["2026-12-04"]), t, 1), null); // nghỉ 2 ngày thì không cứu
  assert.equal(freezeReward(6, 7), 1);
  assert.equal(freezeReward(7, 8), 0);
});

test("kế hoạch hôm nay", () => {
  const base = { goalMinutes: 15, dueCards: 12, reviewedToday: 0, dueMistakes: 2, mistakesToday: 0,
    nextLesson: { id: "x", title: "Bài X", minutes: 10 }, lessonsToday: 0, stage: 1, speakToday: 0, writeThisWeek: 1, stageTestReady: null };
  const p = buildPlan(base);
  assert.deepEqual(p.map((x) => x.key), ["review", "mistakes", "lesson"]);
  assert.ok(p.every((x) => !x.done));
  const p2 = buildPlan({ ...base, goalMinutes: 60, writeThisWeek: 0 });
  assert.deepEqual(p2.map((x) => x.key), ["review", "mistakes", "lesson", "write", "speak"]);
  const done = buildPlan({ ...base, dueCards: 0, reviewedToday: 12, dueMistakes: 0, mistakesToday: 2, lessonsToday: 1 });
  assert.ok(done.filter((x) => x.key !== "speak").every((x) => x.done));
  const five = buildPlan({ ...base, goalMinutes: 5, dueCards: 0, dueMistakes: 0 });
  assert.deepEqual(five.map((x) => x.key), ["lesson"]); // không có ôn thì vẫn có bài mới
});

test("huy hiệu", () => {
  const s = { lessons: 1, streak: 7, cards: 10, matureCards: 0, mistakesFixed: 0, stageUps: 0, writings: 0, speakings: 0, activeDays: 7 };
  assert.deepEqual(earned(s).sort(), ["first_lesson", "streak_3", "streak_7"].sort());
});

import { bandFromRatio, bandOfRange, overallBand, roundIelts, weakestSkill } from "../lib/mock.ts";
import { MOCK_TESTS } from "../content/mock.ts";
import { isCorrect as isOk } from "../lib/grade.ts";

test("quy đổi band thi thử", () => {
  assert.equal(bandFromRatio(12, 12), 9);
  assert.equal(bandFromRatio(9, 12), 7); // 30/40
  assert.equal(bandFromRatio(6, 12), 5.5); // 20/40
  assert.equal(bandFromRatio(0, 12), 0);
  assert.equal(roundIelts(6.125), 6);
  assert.equal(roundIelts(6.25), 6.5);
  assert.equal(roundIelts(6.75), 7);
  assert.equal(bandOfRange(6, 6.5), 6);
  assert.equal(bandOfRange(6.5, 7.5), 7);
  assert.equal(overallBand({ listening: 7, reading: 6.5, writing: 6, speaking: 6 }), 6.5); // 6.375 → 6.5
  assert.equal(overallBand({ listening: 7, reading: null, writing: 6, speaking: 6 }), null);
  assert.equal(weakestSkill({ listening: 7, reading: 6.5, writing: 5.5, speaking: 6 }), "writing");
});

test("đề thi thử hợp lệ", () => {
  for (const m of MOCK_TESTS) {
    const qs = [...m.listening, ...m.reading].flatMap((p) => p.questions);
    assert.ok(qs.length >= 20, `${m.id} đủ câu`);
    for (const q of qs) {
      if (q.kind === "mcq") assert.ok(q.answer >= 0 && q.answer < q.options.length, q.prompt);
      assert.ok(isOk(q, q.kind === "mcq" ? q.answer : q.answers[0]), q.prompt);
    }
    assert.deepEqual(m.speaking.map((s) => s.part), [1, 2, 3]);
  }
});

import { splitTurns, chunk } from "../lib/client/voice.ts";
import { dictationItems, dictationHints } from "../lib/dictation.ts";
import { micProblemFromError, blocksMic } from "../lib/client/mic.ts";

test("giọng đọc: tách hội thoại và chia câu dài", () => {
  const t = splitTurns("Anna: Have you decided? Ben: Not yet. Anna: OK.");
  assert.deepEqual(t.map((x) => x.speaker), ["Anna", "Ben", "Anna"]);
  assert.equal(t[1].text, "Not yet.");
  assert.equal(splitTurns("The meeting is at 9:30 today.").length, 1);
  const long = "This is one sentence. ".repeat(20);
  const parts = chunk(long, 100);
  assert.ok(parts.length > 1 && parts.every((p) => p.length <= 110));
  assert.equal(parts.join(" ").replace(/\s+/g, " ").trim(), long.trim());
});

test("nghe chép và micro", () => {
  const items = dictationItems(LS, 1, ["Could you send me the file, please?"], 0);
  assert.ok(items.length >= 5);
  assert.ok(items.every((x) => !/[:→]/.test(x.en)));
  assert.ok(dictationHints(["the", "worked"]).length >= 2);
  assert.equal(micProblemFromError("audio-capture"), "no-mic");
  assert.ok(blocksMic("insecure") && !blocksMic("no-speech"));
});

test("đề thi thử: đáp án trắc nghiệm hợp lệ, mỗi đề đủ 4 kỹ năng", async () => {
  const { MOCK_TESTS } = await import("../content/mock.ts");
  const ids = new Set<string>();
  for (const m of MOCK_TESTS) {
    assert.ok(!ids.has(m.id), `trùng id ${m.id}`);
    ids.add(m.id);
    assert.ok(m.listening.length >= 2 && m.reading.length >= 2 && m.speaking.length >= 3, m.id);
    for (const p of [...m.listening, ...m.reading])
      for (const q of p.questions) {
        if (q.kind === "mcq") assert.ok(q.answer >= 0 && q.answer < q.options.length, `${m.id}: ${q.prompt}`);
        else assert.ok(q.answers.length > 0, `${m.id}: ${q.prompt}`);
      }
  }
});

import { adaptLevel, interleave, nextLessonReview, pickSession, scoreByLesson, type PoolItem } from "../lib/retrieval.ts";
import { recallMatch } from "../lib/recall.ts";

test("lịch ôn theo bài: giãn khi nhớ tốt, về 1 ngày khi quên", () => {
  let s = { interval: 0, reps: 0, lapses: 0 };
  const steps: number[] = [];
  for (let i = 0; i < 4; i++) { const n = nextLessonReview(s, 1); steps.push(n.dueInDays); s = n; }
  assert.deepEqual(steps, [3, 7, 15, 33]);
  const forgot = nextLessonReview(s, 0.4);
  assert.deepEqual([forgot.dueInDays, forgot.reps, forgot.lapses], [1, 0, 1]);
  const meh = nextLessonReview({ interval: 10, reps: 3, lapses: 0 }, 0.6);
  assert.equal(meh.dueInDays, 12);
  assert.equal(nextLessonReview({ interval: 100, reps: 9, lapses: 0 }, 1).dueInDays, 120);
});

test("độ khó tự chỉnh theo kết quả gần đây", () => {
  assert.equal(adaptLevel([]), "normal");
  assert.equal(adaptLevel([0.5, 0.6]), "easier");
  assert.equal(adaptLevel([1, 0.95]), "harder");
  assert.equal(adaptLevel([1]), "normal"); // một lượt chưa đủ để tăng độ khó
  assert.equal(adaptLevel([0.8, 0.85, 0.7]), "normal");
});

test("ôn trộn: phủ nhiều bài, xen kẽ, theo độ khó", () => {
  const pool: PoolItem[] = [];
  for (const l of LESSONS.slice(0, 5)) l.exercises.forEach((ex, i) => pool.push({ lessonId: l.id, exIndex: i, ex, weight: 1 }));
  const p = pickSession(pool, { size: 10, perLesson: 2, level: "normal", seed: 42 });
  assert.equal(p.length, 10);
  assert.equal(new Set(p.map((x) => x.lessonId)).size, 5);
  for (let i = 1; i < p.length; i++) assert.notEqual(p[i].lessonId, p[i - 1].lessonId, "hai câu liền nhau cùng bài");
  assert.equal(new Set(p.map((x) => `${x.lessonId}#${x.exIndex}`)).size, 10, "không trùng câu");
  const kindOf = (x: { lessonId: string; exIndex: number }) => LESSONS.find((l) => l.id === x.lessonId)!.exercises[x.exIndex].kind;
  const prod = (xs: typeof p) => xs.filter((x) => ["fill", "order"].includes(kindOf(x))).length;
  const hard = pickSession(pool, { size: 10, perLesson: 2, level: "harder", seed: 42 });
  const easy = pickSession(pool, { size: 10, perLesson: 2, level: "easier", seed: 42 });
  assert.ok(prod(hard) > prod(easy), `harder ${prod(hard)} > easier ${prod(easy)}`);
  // bài trọng số cao được chọn trước khi chỉ còn chỗ cho ít bài
  const w = pool.map((x) => ({ ...x, weight: x.lessonId === LESSONS[4].id ? 5 : 1 }));
  assert.ok(pickSession(w, { size: 2, perLesson: 1, level: "normal", seed: 1 }).some((x) => x.lessonId === LESSONS[4].id));
  const r = scoreByLesson([{ lessonId: "a", exIndex: 0 }, { lessonId: "a", exIndex: 1 }, { lessonId: "b", exIndex: 0 }], [true, false, true]);
  assert.deepEqual(r.map((x) => [x.lessonId, x.score]), [["a", 0.5], ["b", 1]]);
  const il = interleave([{ lessonId: "a", ex: pool[0].ex }, { lessonId: "a", ex: pool[1].ex }, { lessonId: "b", ex: pool[2].ex }], () => 0.3);
  assert.deepEqual(il.map((x) => x.lessonId), ["a", "b", "a"]);
});

test("thẻ gõ đáp án: chấp nhận lỗi gõ nhỏ", () => {
  assert.equal(recallMatch("on time", "on time"), "right");
  assert.equal(recallMatch("On Time.", "on time"), "right");
  assert.equal(recallMatch("realize", "realise"), "close");
  assert.equal(recallMatch("question", "question (v)"), "right");
  assert.equal(recallMatch("busy", "free"), "wrong");
  assert.equal(recallMatch("", "free"), "wrong");
});

test("kế hoạch hôm nay có ôn trộn trước bài mới và ôn tổng hợp tuần", () => {
  const base = { goalMinutes: 30, dueCards: 5, reviewedToday: 0, dueMistakes: 0, mistakesToday: 0,
    nextLesson: { id: "x", title: "X", minutes: 10 }, lessonsToday: 0, stage: 2, speakToday: 0, writeThisWeek: 1, stageTestReady: null };
  const p = buildPlan({ ...base, dueLessons: 3, weeklyDue: true });
  assert.deepEqual(p.map((x) => x.key), ["review", "mixed", "lesson", "weekly", "speak"]);
  const d = buildPlan({ ...base, dueLessons: 0, mixedToday: 1, weeklyToday: 1 });
  assert.ok(d.find((x) => x.key === "mixed")!.done && d.find((x) => x.key === "weekly")!.done);
});

import { drawStageTest, validDraw } from "../lib/stageDraw.ts";
import { TEST_SIZE } from "../content/stageTests.ts";

test("kiểm tra cuối chặng: bốc đề cân bằng, mỗi lần một đề khác", () => {
  for (let s = 0; s <= 7; s++) {
    const bank = STAGE_TESTS[s];
    assert.ok(bank.length >= 20, `chặng ${s} có ${bank.length} câu`);
    const a = drawStageTest(bank, TEST_SIZE, 1), b = drawStageTest(bank, TEST_SIZE, 2);
    assert.equal(a.length, TEST_SIZE);
    assert.ok(validDraw(bank, a, TEST_SIZE));
    assert.ok(a.filter((i) => bank[i].kind === "listen").length >= 3);
    assert.notDeepEqual([...a].sort(), [...b].sort());
    // câu nghe dồn về cuối
    const firstListen = a.findIndex((i) => bank[i].kind === "listen");
    assert.ok(a.slice(firstListen).every((i) => bank[i].kind === "listen"));
  }
  assert.equal(validDraw(STAGE_TESTS[0], [0, 0, 1], TEST_SIZE), false);
  assert.equal(validDraw(STAGE_TESTS[0], "x", TEST_SIZE), false);
  assert.equal(validDraw(STAGE_TESTS[0], [...Array(TEST_SIZE).keys()].map((i) => i + 100), TEST_SIZE), false);
});

test("xếp chặng: mỗi mức có ít nhất 6 câu, chọn ngẫu nhiên giữa các câu cùng mức", () => {
  for (let L = 0; L <= 7; L++) assert.ok(PLACEMENT.filter((x) => x.level === L).length >= 6, `mức ${L}`);
  const seen = new Set<number>();
  for (let k = 0; k < 30; k++) seen.add(nextItem(PLACEMENT, 3, [], () => (k % 6) / 6)!);
  assert.ok(seen.size >= 3);
  assert.ok([...seen].every((i) => PLACEMENT[i].level === 3));
});


test("đề Viết có bài mẫu, câu hỏi Nói có câu trả lời mẫu", () => {
  assert.ok(WRITING.length >= 22);
  assert.equal(new Set(WRITING.map((w) => w.id)).size, WRITING.length);
  for (const w of WRITING) {
    assert.ok(w.model, `thiếu bài mẫu ${w.id}`);
    const words = w.model!.text.split(/\s+/).length;
    assert.ok(words >= w.minWords, `${w.id}: bài mẫu ${words} từ < ${w.minWords}`);
  }
  for (let s = 0; s <= 7; s++) assert.ok(WRITING.filter((w) => w.stage === s).length >= 2, `chặng ${s} ít đề Viết`);
  assert.equal(new Set(SPEAKING_QUESTIONS.map((q) => q.id)).size, SPEAKING_QUESTIONS.length);
  for (const q of SPEAKING_QUESTIONS) assert.ok(q.sample, `thiếu mẫu ${q.id}`);
  for (const q of SPEAKING_QUESTIONS.filter((x) => x.part === 2)) assert.equal(q.cue?.length, 4, q.id);
  for (let s = 0; s <= 7; s++) assert.ok(SPEAKING[s].length >= 10);
});

test("chủ đề từ vựng: đủ chặng, không trùng, kiểm tra nhanh hợp lệ", async () => {
  const { TOPICS } = await import("../content/topics.ts");
  const { buildTopicQuiz, hintOf, QUIZ_MEANING, QUIZ_RECALL } = await import("../lib/topicQuiz.ts");
  const { recallMatch } = await import("../lib/recall.ts");
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, TOPICS.length);
  for (let s = 0; s <= 7; s++) assert.ok(TOPICS.filter((t) => t.stage === s).length >= 2, `chặng ${s} thiếu chủ đề`);
  for (const t of TOPICS) {
    assert.ok(t.words.length >= 10, t.id);
    assert.equal(new Set(t.words.map((w) => w.en.toLowerCase())).size, t.words.length, `${t.id}: trùng từ`);
    assert.equal(new Set(t.words.map((w) => w.vi)).size, t.words.length, `${t.id}: trùng nghĩa (làm câu chọn nghĩa có 2 đáp án)`);
    for (const w of t.words) assert.ok(w.ex && w.ex.length > w.en.length, `${t.id}/${w.en}: thiếu ví dụ`);
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const q = buildTopicQuiz(t, rand);
    assert.equal(q.length, QUIZ_MEANING + QUIZ_RECALL);
    assert.equal(new Set(q.map((x) => x.word)).size, q.length, "mỗi câu một từ khác nhau");
    for (const x of q) {
      if (x.kind === "meaning") { assert.equal(x.options.length, 4); assert.equal(x.options[x.answer], t.words[x.word].vi); assert.equal(new Set(x.options).size, 4); }
      else assert.equal(recallMatch(x.answer, t.words[x.word].en), "right");
    }
  }
  assert.equal(hintOf("work-life balance"), "w _ _ _ _ _ _ _ _   b _ _ _ _ _ _");
});

test("bài đọc: đủ chặng, đáp án hợp lệ, từ điền có trong bài", async () => {
  const { READING, questionsOf, TFNG, YNNG } = await import("../content/reading.ts");
  const { normalize } = await import("../lib/grade.ts");
  assert.equal(new Set(READING.map((r) => r.id)).size, READING.length);
  for (let s = 0; s <= 7; s++) assert.ok(READING.some((r) => r.stage === s), `chặng ${s} chưa có bài đọc`);
  for (const r of READING) {
    const text = normalize(r.paragraphs.map((p) => p.text).join(" "));
    assert.ok(questionsOf(r).length >= 5, r.id);
    for (const s of r.sections) {
      if (s.type === "headings") {
        const opts = JSON.stringify((s.questions[0] as any).options);
        for (const q of s.questions) assert.equal(JSON.stringify((q as any).options), opts, `${r.id}: tiêu đề phải dùng chung danh sách`);
        assert.equal(new Set(s.questions.map((q: any) => q.answer)).size, s.questions.length, `${r.id}: mỗi tiêu đề chỉ dùng 1 lần`);
        for (const q of s.questions) assert.ok(r.paragraphs.some((p) => `Paragraph ${p.label}` === q.prompt), `${r.id}: ${q.prompt} không có`);
      }
      for (const q of s.questions) {
        if (q.kind === "mcq") {
          assert.ok(q.answer >= 0 && q.answer < q.options.length, `${r.id}: ${q.prompt}`);
          if (s.type === "tfng") assert.deepEqual(q.options, TFNG);
          if (s.type === "ynng") assert.deepEqual(q.options, YNNG);
        } else {
          assert.ok(q.answers.some((a) => text.includes(normalize(a)) || /^\d+$/.test(a)), `${r.id}: "${q.answers[0]}" không có trong bài`);
        }
      }
    }
  }
});

test("bài nghe: đủ chặng, chia lượt nói đúng, đáp án điền có trong lời thoại", async () => {
  const { LISTENING, listeningQuestions } = await import("../content/listening.ts");
  const { splitTurns } = await import("../lib/client/voice.ts");
  const { normalize } = await import("../lib/grade.ts");
  assert.equal(new Set(LISTENING.map((t) => t.id)).size, LISTENING.length);
  for (let s = 0; s <= 7; s++) assert.ok(LISTENING.some((t) => t.stage === s), `chặng ${s} chưa có bài nghe`);
  for (const t of LISTENING) {
    const text = normalize(t.text);
    assert.ok(listeningQuestions(t).length >= 5, t.id);
    const turns = splitTurns(t.text);
    if (/^[A-Z][a-z]+: /.test(t.text)) assert.ok(turns.length >= 3 && turns.every((x) => x.speaker), `${t.id}: lời thoại chưa tách được lượt`);
    for (const sec of t.sections) for (const q of sec.questions) {
      if (q.kind === "mcq") assert.ok(q.answer >= 0 && q.answer < q.options.length, `${t.id}: ${q.prompt}`);
      else assert.ok(q.answers.some((a) => text.includes(normalize(a))) || q.answers.some((a) => /^\d+$/.test(a)), `${t.id}: "${q.answers[0]}" không có trong lời thoại`);
    }
  }
});

test("chọn bài Đọc/Nghe cho hôm nay: xen kẽ, ưu tiên dạng yếu, kế hoạch có mục mới", async () => {
  const { typeStats, weakestType, pickSkill, pickItem } = await import("../lib/skillPick.ts");
  const st = typeStats([[["tfng", false], ["tfng", false], ["mcq", true]], [["tfng", true], ["tfng", false], ["headings", true]]]);
  assert.equal(st[0].type, "tfng"); assert.equal(st[0].total, 4); assert.equal(st[0].right, 1);
  assert.equal(weakestType(st)?.type, "tfng");
  assert.equal(weakestType(typeStats([[["tfng", false], ["tfng", false]]])), null, "cần ít nhất 4 câu mới kết luận");
  const reading = [
    { id: "r2-a", stage: 2, titleVi: "A", minutes: 8, types: ["mcq"] },
    { id: "r3-b", stage: 3, titleVi: "B", minutes: 10, types: ["headings"] },
    { id: "r3-c", stage: 3, titleVi: "C", minutes: 10, types: ["tfng"] },
    { id: "r5-d", stage: 5, titleVi: "D", minutes: 18, types: ["tfng"] },
  ];
  assert.equal(pickItem(reading, 3, {}, null)?.stage, 3, "chọn bài đúng chặng, không vượt chặng");
  assert.equal(pickItem(reading, 3, {}, "tfng")?.id, "r3-c", "ưu tiên bài có dạng yếu");
  assert.equal(pickItem(reading, 3, { "r3-b": { best: 10, total: 10 }, "r3-c": { best: 9, total: 10 } }, null)?.id, "r2-a", "bài chưa làm trước bài đã làm tốt");
  const listening = [{ id: "l3-x", stage: 3, titleVi: "X", minutes: 7, types: ["form"] }];
  const base = { stage: 3, reading, listening, best: {}, readStats: [], listenStats: [] };
  assert.equal(pickSkill({ ...base, dayNum: 10 })?.kind, "read");
  assert.equal(pickSkill({ ...base, dayNum: 11 })?.kind, "listen");
  assert.equal(pickSkill({ ...base, dayNum: 10, readStats: st })?.weakType, "tfng");

  const { buildPlan } = await import("../lib/dailyPlan.ts");
  const plan = {
    goalMinutes: 45, dueCards: 0, reviewedToday: 0, dueMistakes: 0, mistakesToday: 0,
    nextLesson: { id: "x", title: "Bài", minutes: 10 }, lessonsToday: 0, stage: 3, speakToday: 0, writeThisWeek: 1, stageTestReady: null,
    skill: { label: "Luyện Đọc", detail: "C", minutes: 10, href: "/practice/reading/r3-c" }, topic: { title: "Họp", href: "/practice/vocab/t3" },
  };
  assert.deepEqual(buildPlan(plan).map((x) => x.key), ["lesson", "skill", "topic", "speak"]);
  assert.ok(buildPlan({ ...plan, skillToday: 1, vocabToday: 1 }).filter((x) => x.key === "skill" || x.key === "topic").every((x) => x.done));
  assert.deepEqual(buildPlan({ ...plan, goalMinutes: 15 }).map((x) => x.key), ["lesson", "topic"], "ít thời gian thì không chen bài Đọc dài");
});

test("mẫu câu công sở: đủ dữ liệu, không trùng mã với chủ đề, kiểm tra chọn câu hợp lệ", async () => {
  const { PHRASEBOOKS } = await import("../content/phrases.ts");
  const { TOPICS, topicById } = await import("../content/topics.ts");
  const { buildTopicQuiz } = await import("../lib/topicQuiz.ts");
  const ids = [...TOPICS, ...PHRASEBOOKS].map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(PHRASEBOOKS.length >= 12);
  for (const p of PHRASEBOOKS) {
    assert.ok(p.id.startsWith("p-"));
    assert.equal(topicById(p.id), p);
    assert.equal(p.words.length, 8, p.id);
    assert.equal(new Set(p.words.map((w) => w.vi)).size, 8, `${p.id}: trùng nghĩa`);
    for (const w of p.words) assert.ok(w.ex && w.ex.toLowerCase().includes(w.en.replace(/\.\.\.$/, "").replace(/[.?!]$/, "").slice(0, 12).toLowerCase()), `${p.id}: ví dụ phải chứa mẫu câu "${w.en}"`);
    const q = buildTopicQuiz(p, Math.random, "phrase");
    assert.equal(q.length, 8);
    for (const x of q) if (x.kind === "pick") assert.equal(x.options[x.answer], p.words[x.word].en);
    assert.ok(q.every((x) => x.kind !== "recall"), "mẫu câu không bắt gõ lại cả câu");
  }
});

test("hội thoại nhập vai: mỗi lượt đúng một câu hay nhất, có góp ý, kế hoạch gợi ý khi dư thời gian", async () => {
  const { ROLEPLAYS, LEVEL_POINTS } = await import("../content/roleplays.ts");
  const { splitTurns } = await import("../lib/client/voice.ts");
  assert.equal(new Set(ROLEPLAYS.map((r) => r.id)).size, ROLEPLAYS.length);
  assert.ok(ROLEPLAYS.length >= 8);
  for (const r of ROLEPLAYS) {
    assert.ok(r.id.startsWith("rp-"));
    assert.ok(r.steps.length >= 4, r.id);
    for (const s of r.steps) {
      assert.equal(s.choices.filter((c) => c.level === "best").length, 1, `${r.id}: "${s.say}" cần đúng 1 câu hay nhất`);
      assert.ok(s.choices.some((c) => c.level === "bad"), `${r.id}: cần một lựa chọn sai để học`);
      assert.equal(new Set(s.choices.map((c) => c.text)).size, s.choices.length);
      for (const c of s.choices) assert.ok(c.feedback.length > 10, `${r.id}: thiếu góp ý`);
      assert.equal(splitTurns(s.say).length, 1, "câu của đối phương không được bị tách lượt nói");
    }
  }
  assert.equal(LEVEL_POINTS.best + LEVEL_POINTS.ok + LEVEL_POINTS.bad, 3);
  const { buildPlan } = await import("../lib/dailyPlan.ts");
  const base = { goalMinutes: 30, dueCards: 0, reviewedToday: 0, dueMistakes: 0, mistakesToday: 0, nextLesson: { id: "x", title: "B", minutes: 10 },
    lessonsToday: 0, stage: 2, speakToday: 0, writeThisWeek: 1, stageTestReady: null, roleplay: { title: "Gọi báo đến muộn", href: "/practice/roleplay/rp-late" } };
  assert.deepEqual(buildPlan(base).map((x) => x.key), ["lesson", "roleplay", "speak"]);
  assert.deepEqual(buildPlan({ ...base, goalMinutes: 15 }).map((x) => x.key), ["lesson", "speak"]);
});

test("từ hay quên học lại theo bậc 1 → 3 → 7 ngày", () => {
  let c = { ease: 2.5, interval: 10, reps: 3, lapses: 0 };
  const forgot = schedule(c, "again");
  assert.equal(forgot.lapses, 1);
  const steps: number[] = [];
  let s: { ease: number; interval: number; reps: number; lapses: number } = forgot;
  for (let i = 0; i < 4; i++) { const n = schedule(s, "good"); steps.push(n.dueInDays); s = n; }
  assert.deepEqual(steps.slice(0, 3), [1, 3, 7]);
  assert.ok(steps[3] > 7); // sau bậc 7 ngày thì giãn theo độ dễ
  c = { ease: 2.5, interval: 0, reps: 0, lapses: 0 };
  assert.equal(schedule(c, "good").dueInDays, 1); // từ chưa quên lần nào: lịch cũ
});

import { buildDrill, classifyPair, exerciseTypes, mistakeType, rankTypes, scoreByType, DRILL_PER_TYPE } from "../lib/errorTypes.ts";

test("phân loại lỗi", () => {
  assert.equal(classifyPair("checks", "check"), "s_es");
  assert.equal(classifyPair("studies", "study"), "s_es");
  assert.equal(classifyPair("are", "is"), "agreement");
  assert.equal(classifyPair("is talking", "talks"), "tense");
  assert.equal(classifyPair("sent", "send"), "tense");
  assert.equal(classifyPair("have worked", "worked"), "tense");
  assert.equal(classifyPair("an", "a"), "article");
  assert.equal(classifyPair("since", "for"), "preposition");
  assert.equal(classifyPair("better", "more good"), "word_form");
  assert.equal(classifyPair("planning", "planing"), "spelling");
  assert.equal(classifyPair("I usually leave at 6", "I leave usually at 6"), "word_order");
  assert.equal(classifyPair("Hạn chót", "Cuộc họp"), "vocab");
  // câu chọn đáp án: chọn nhầm từ có thật không tính là chính tả
  const mcq = { kind: "mcq" as const, prompt: "___ is the toilet?", options: ["Where", "When"], answer: 0, explain: "" };
  assert.notEqual(mistakeType(mcq, "When", "grammar"), "spelling");
  const fill = { kind: "fill" as const, prompt: "She ___ (send) the invoice.", answers: ["sent"], explain: "" };
  assert.deepEqual(exerciseTypes(fill, "grammar"), ["tense"]);
  assert.equal(mistakeType(fill, "sended", "grammar"), "tense");
  assert.equal(mistakeType(fill, "(bỏ trống)", "grammar"), "tense");
  assert.deepEqual(exerciseTypes({ kind: "mcq", prompt: "She ___ email.", options: ["check", "checks"], answer: 1, explain: "" }), ["s_es"]);
});

test("bài luyện lỗi tuần", () => {
  const ms = [
    { key: "lesson:a#0", type: "s_es" as const, times: 3, open: true },
    { key: "lesson:a#1", type: "s_es" as const, times: 1, open: false },
    { key: "lesson:b#0", type: "tense" as const, times: 2, open: true },
    { key: "lesson:c#0", type: "article" as const, times: 1, open: false },
    { key: "lesson:d#0", type: "vocab" as const, times: 1, open: false },
  ];
  const rank = rankTypes(ms);
  assert.equal(rank[0].type, "s_es");
  assert.equal(rank.length, 4);
  const ex = { kind: "mcq" as const, prompt: "", options: ["a", "b"], answer: 0, explain: "" };
  const cands = [
    ...["x", "y", "z"].map((l, i) => ({ key: `lesson:${l}#${i}`, lessonId: l, ex, types: ["s_es" as const] })),
    { key: "lesson:a#0", lessonId: "a", ex, types: ["s_es" as const] }, // câu đã sai: không tính là câu mới
    { key: "lesson:t#0", lessonId: "t", ex, types: ["tense" as const] },
  ];
  const d = buildDrill(ms, cands, 42);
  const keys = d.map((p) => p.key);
  assert.equal(new Set(keys).size, keys.length); // không trùng câu
  assert.deepEqual([...new Set(d.map((p) => p.type))].sort(), ["article", "s_es", "tense"]); // 3 loại nặng nhất
  const ses = d.filter((p) => p.type === "s_es");
  assert.equal(ses.length, DRILL_PER_TYPE);
  assert.equal(ses.filter((p) => p.own).length, 2);
  assert.equal(d[0].type === d[1].type, false); // xen kẽ các loại
  assert.deepEqual(buildDrill(ms, cands, 42), d); // cùng hạt giống → cùng bài trong tuần
  const by = scoreByType(d, d.map((p) => p.type === "s_es"));
  assert.deepEqual(by.find((b) => b.type === "s_es"), { type: "s_es", ok: 4, n: 4 });
});

import { daysLeftInWeek, phrasesUsed, pickBrief, pickPhrases, progressNote, speakingPart, weekStreak } from "../lib/weekly.ts";
import { mondayOf } from "../lib/dates.ts";

test("bài nộp tuần", () => {
  assert.equal(mondayOf("2026-12-11"), "2026-12-07"); // thứ Sáu
  assert.equal(mondayOf("2026-12-13"), "2026-12-07"); // Chủ nhật
  assert.equal(mondayOf("2026-12-14"), "2026-12-14");
  assert.equal(daysLeftInWeek("2026-12-07", "2026-12-07"), 7);
  assert.equal(daysLeftInWeek("2026-12-13", "2026-12-07"), 1);
  assert.equal(weekStreak(["2026-11-30", "2026-11-23", "2026-11-09"], "2026-12-07"), 2); // tuần này chưa nộp, vẫn giữ chuỗi
  assert.equal(weekStreak(["2026-12-07", "2026-11-30"], "2026-12-07"), 2);
  assert.equal(weekStreak(["2026-11-23"], "2026-12-07"), 0);
  const b = pickBrief(3, "2026-12-07");
  assert.equal(b.write.stage, 3);
  assert.equal(b.speak.part, 2);
  assert.equal(speakingPart(0, 5), 1);
  assert.deepEqual(pickBrief(3, "2026-12-07"), b); // cố định trong tuần
  const next = pickBrief(3, "2026-12-14", [b.write.id, b.speak.id]);
  assert.notEqual(next.speak.id, b.speak.id); // không lặp đề đã nộp
  assert.notEqual(next.suggested, b.suggested); // xen kẽ Viết và Nói
  const hi = pickBrief(7, "2026-12-07");
  assert.ok(hi.write.stage === 7);
  assert.deepEqual(phrasesUsed("Due to the delay, we made a decision. Please keep me updated.", ["due to", "make a decision", "keep someone updated", "as a result"]),
    ["due to", "make a decision", "keep someone updated"]);
  assert.deepEqual(pickPhrases(["deadline", "meet a deadline", "hạn chót", "This is a very long example sentence here", "meet a deadline"], 3), ["meet a deadline", "deadline"]);
  const notes = progressNote([{ kind: "write", band: 5.5, words: 180 }, { kind: "speak", band: 5, words: 90 }, { kind: "write", band: 4.5, words: 120 }]);
  assert.deepEqual(notes, [{ kind: "write", firstBand: 4.5, lastBand: 5.5, firstWords: 120, lastWords: 180, count: 2 }]);
});

test("kế hoạch hôm nay: bài nộp tuần và luyện lỗi", () => {
  const base = { goalMinutes: 30, dueCards: 0, reviewedToday: 0, dueMistakes: 0, mistakesToday: 0, nextLesson: { id: "x", title: "B", minutes: 10 },
    lessonsToday: 0, stage: 2, speakToday: 0, writeThisWeek: 0, stageTestReady: null };
  const early = buildPlan({ ...base, goalMinutes: 15, output: { submitted: false, today: false, daysLeft: 6 } });
  assert.ok(!early.some((x) => x.key === "output")); // đầu tuần, ít thời gian: chưa chen vào
  assert.ok(!early.some((x) => x.key === "write"));
  const late = buildPlan({ ...base, goalMinutes: 15, output: { submitted: false, today: false, daysLeft: 2 } });
  assert.ok(late.some((x) => x.key === "output")); // cuối tuần: luôn có
  const sub = buildPlan({ ...base, output: { submitted: true, today: false, daysLeft: 2 } });
  assert.ok(!sub.some((x) => x.key === "output"));
  const drill = buildPlan({ ...base, drill: { ready: true, doneThisWeek: false, today: false } });
  assert.ok(drill.some((x) => x.key === "drill" && !x.done));
  const done = buildPlan({ ...base, drill: { ready: false, doneThisWeek: true, today: true } });
  assert.ok(done.some((x) => x.key === "drill" && x.done));
});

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
