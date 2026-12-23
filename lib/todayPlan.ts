import "server-only";
import type { User } from "./auth";
import {
  countDue, countDueMistakes, dailyCounts, getStreak, nextLesson, readingBest, skillDetails, stageComplete, todayActivity, topicProgress, weekSummary,
} from "./learning";
import { stageById } from "@/content/stages";
import { STAGE_TESTS } from "@/content/stageTests";
import { lessonsOfStage } from "@/content/lessons";
import { buildPlan } from "./dailyPlan";
import { countDueLessons, weeklyDue } from "./review";
import { pickSkill, typeStats } from "./skillPick";
import { READING } from "@/content/reading";
import { LISTENING } from "@/content/listening";
import { TOPICS } from "@/content/topics";
import { ROLEPLAYS } from "@/content/roleplays";
import { TYPE_TIPS, type ReadingType } from "@/content/readingTips";
import { dayOf, mondayOf } from "./dates";
import { drillReady, drillStatus } from "./errorLog";
import { outputStreak, thisWeekOutput } from "./weeklyOutput";
import { daysLeftInWeek } from "./weekly";

/** Kế hoạch hôm nay và các số liệu đi kèm. Dùng chung cho trang Hôm nay và kết nối Claude (MCP). */
export function todayPlan(u: User) {
  const { streak, doneToday } = getStreak(u.id);
  const act = todayActivity(u.id);
  const goal = u.minutes_per_day ?? 15;
  const next = nextLesson(u);
  const stage = stageById(u.stage ?? 0);
  const ready = stageComplete(u, stage.id) && !!STAGE_TESTS[stage.id];
  const noContent = lessonsOfStage(stage.id).length === 0;
  const counts = dailyCounts(u.id);
  const week = weekSummary(u.id);
  const best = readingBest(u.id);
  const sp = pickSkill({
    stage: stage.id, dayNum: Math.floor(Date.parse(`${dayOf()}T00:00:00Z`) / 86400000),
    reading: READING.map((r) => ({ id: r.id, stage: r.stage, titleVi: r.titleVi, minutes: r.minutes, types: r.sections.map((s) => s.type) })),
    listening: LISTENING.map((t) => ({ id: t.id, stage: t.stage, titleVi: t.titleVi, minutes: t.minutes, types: t.sections.map((s) => s.type) })),
    best, readStats: typeStats(skillDetails(u.id, "read")), listenStats: typeStats(skillDetails(u.id, "listen")),
  });
  const tp = topicProgress(u.id);
  const topic = TOPICS.filter((t) => t.stage <= stage.id && !tp[t.id]).sort((a, b) => b.stage - a.stage)[0];
  const rpNext = ROLEPLAYS.filter((r) => r.stage <= stage.id + 1 && !best[r.id]).sort((a, b) => a.stage - b.stage)[0]
    ?? ROLEPLAYS.filter((r) => r.stage <= stage.id + 1 && best[r.id] && best[r.id].best < best[r.id].total)[0];
  const out = thisWeekOutput(u.id);
  const outLeft = daysLeftInWeek(dayOf(), mondayOf());
  const outStreak = outputStreak(u.id);
  const ds = drillStatus(u.id);
  const plan = buildPlan({
    goalMinutes: goal,
    dueCards: countDue(u.id), reviewedToday: counts.review ?? 0,
    dueMistakes: countDueMistakes(u.id), mistakesToday: counts.mistake ?? 0,
    nextLesson: next ? { id: next.id, title: next.title, minutes: next.minutes } : null,
    lessonsToday: counts.lesson ?? 0, stage: stage.id,
    speakToday: counts.speak ?? 0, writeThisWeek: week.writes,
    stageTestReady: !next && ready ? stage.id : null,
    dueLessons: countDueLessons(u.id), mixedToday: counts.mixed ?? 0,
    weeklyDue: weeklyDue(u.id), weeklyToday: counts.weekly ?? 0,
    skill: sp ? {
      label: sp.kind === "read" ? "Luyện Đọc" : "Luyện Nghe",
      detail: sp.weakType ? `${sp.title} (luyện ${TYPE_TIPS[sp.weakType as ReadingType].name})` : sp.title,
      minutes: sp.minutes, href: sp.kind === "read" ? `/practice/reading/${sp.id}` : `/practice/listening/tests/${sp.id}`,
    } : null,
    skillToday: (counts.read ?? 0) + (counts.listen_test ?? 0),
    roleplay: rpNext ? { title: rpNext.titleVi, href: `/practice/roleplay/${rpNext.id}` } : null, roleplayToday: counts.roleplay ?? 0,
    topic: topic ? { title: topic.titleVi, href: `/practice/vocab/${topic.id}` } : null, vocabToday: counts.vocab ?? 0,
    output: { submitted: !!out, today: (counts.output ?? 0) > 0, daysLeft: outLeft },
    drill: { ready: !ds.doneThisWeek && drillReady(u.id), doneThisWeek: ds.doneThisWeek, today: (counts.errors ?? 0) > 0 },
  });
  return { streak, doneToday, act, goal, next, stage, ready, noContent, week, out, outLeft, outStreak, plan };
}
