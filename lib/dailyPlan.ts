// Kế hoạch hôm nay: chia số phút người học đặt ra thành các việc cụ thể.
export type PlanInput = {
  goalMinutes: number;
  dueCards: number; reviewedToday: number;
  dueMistakes: number; mistakesToday: number;
  nextLesson: { id: string; title: string; minutes: number } | null;
  lessonsToday: number;
  stage: number;
  speakToday: number; writeThisWeek: number;
  stageTestReady: number | null;
  dueLessons?: number; mixedToday?: number; // ôn trộn bài cũ đến hạn
  weeklyDue?: boolean; weeklyToday?: number; // ôn tổng hợp tuần
  skill?: { label: string; detail: string; minutes: number; href: string } | null; skillToday?: number; // một bài Đọc hoặc Nghe
  topic?: { title: string; href: string } | null; vocabToday?: number; // chủ đề từ vựng chưa học của chặng
  roleplay?: { title: string; href: string } | null; roleplayToday?: number; // hội thoại nhập vai
  // Bài nộp tuần (một bài Nói hoặc Viết hoàn chỉnh, hạn Chủ nhật). Có trường này thì thay cho mục "Viết một bài ngắn".
  output?: { submitted: boolean; today: boolean; daysLeft: number } | null;
  drill?: { ready: boolean; doneThisWeek: boolean; today: boolean } | null; // bài luyện lỗi của tuần
};

export type PlanItem = { key: string; label: string; detail: string; minutes: number; done: boolean; href: string };

export function buildPlan(p: PlanInput): PlanItem[] {
  const items: PlanItem[] = [];
  let budget = p.goalMinutes;

  // 1. Ôn thẻ đến hạn trước, vì để lâu sẽ quên (tối đa 20 thẻ, khoảng 6 thẻ mỗi phút... tính 10 giây một thẻ).
  const cardTarget = Math.min(20, p.reviewedToday + p.dueCards);
  if (cardTarget > 0) {
    const m = Math.max(1, Math.ceil((cardTarget * 10) / 60));
    items.push({ key: "review", label: "Ôn thẻ từ vựng", detail: `${Math.min(p.reviewedToday, cardTarget)}/${cardTarget} thẻ`, minutes: m,
      done: p.reviewedToday >= cardTarget || p.dueCards === 0, href: "/review" });
    budget -= m;
  }
  // 1b. Ôn trộn bài cũ đến hạn (luyện truy xuất, xen kẽ). Làm trước bài mới để bài cũ không bị quên.
  if ((p.dueLessons ?? 0) > 0 || (p.mixedToday ?? 0) > 0) {
    const n = Math.min(10, (p.dueLessons ?? 0) * 2);
    items.push({ key: "mixed", label: "Ôn trộn bài cũ", detail: (p.mixedToday ?? 0) > 0 ? "Đã ôn hôm nay" : `${p.dueLessons} bài đến hạn, khoảng ${Math.max(4, n)} câu`,
      minutes: 5, done: (p.mixedToday ?? 0) > 0, href: "/practice/mixed" });
    budget -= 5;
  }
  // 2. Sửa lỗi đến hạn (tối đa 3 lỗi một ngày).
  const mTarget = Math.min(3, p.mistakesToday + p.dueMistakes);
  if (mTarget > 0) {
    items.push({ key: "mistakes", label: "Sửa lỗi cũ", detail: `${Math.min(p.mistakesToday, mTarget)}/${mTarget} lỗi`, minutes: mTarget,
      done: p.mistakesToday >= mTarget || p.dueMistakes === 0, href: "/mistakes" });
    budget -= mTarget;
  }
  // 3. Bài mới, hoặc kiểm tra cuối chặng nếu đã học hết.
  if (p.lessonsToday > 0) {
    items.push({ key: "lesson", label: "Bài mới", detail: "Đã xong bài hôm nay", minutes: 0, done: true, href: "/path" });
  } else if (p.nextLesson && (budget >= 5 || items.length === 0)) {
    items.push({ key: "lesson", label: "Bài mới", detail: p.nextLesson.title, minutes: p.nextLesson.minutes, done: false, href: `/lesson/${p.nextLesson.id}` });
    budget -= p.nextLesson.minutes;
  } else if (p.stageTestReady !== null && budget >= 10) {
    items.push({ key: "test", label: "Kiểm tra cuối chặng", detail: `Chặng ${p.stageTestReady}, khoảng 10 phút`, minutes: 10, done: false, href: `/stage-test/${p.stageTestReady}` });
    budget -= 10;
  }
  // 3b. Ôn tổng hợp mỗi tuần một lần (ưu tiên bài yếu).
  if ((p.weeklyToday ?? 0) > 0) {
    items.push({ key: "weekly", label: "Ôn tổng hợp tuần", detail: "Đã làm", minutes: 0, done: true, href: "/practice/mixed?mode=weekly" });
  } else if (p.weeklyDue && budget >= 8) {
    items.push({ key: "weekly", label: "Ôn tổng hợp tuần", detail: "15 câu từ mọi bài đã học", minutes: 10, done: false, href: "/practice/mixed?mode=weekly" });
    budget -= 10;
  }
  // 3c0. Luyện lỗi của tuần: gom lỗi hay mắc thành 12 câu, mỗi tuần một lần.
  if (p.drill?.today) {
    items.push({ key: "drill", label: "Luyện lỗi của tuần", detail: "Đã làm", minutes: 0, done: true, href: "/mistakes/week" });
  } else if (p.drill?.ready && !p.drill.doneThisWeek && budget >= 6) {
    items.push({ key: "drill", label: "Luyện lỗi của tuần", detail: "12 câu cho 3 loại lỗi bạn hay mắc", minutes: 8, done: false, href: "/mistakes/week" });
    budget -= 8;
  }
  // 3c. Một bài Đọc hoặc Nghe (xen kẽ theo ngày, ưu tiên dạng câu yếu). Từ chặng 1, khi còn đủ thời gian.
  if ((p.skillToday ?? 0) > 0) {
    items.push({ key: "skill", label: "Đọc / Nghe", detail: "Đã làm một bài hôm nay", minutes: 0, done: true, href: "/practice" });
  } else if (p.skill && p.stage >= 1 && budget >= Math.min(8, p.skill.minutes)) {
    items.push({ key: "skill", label: p.skill.label, detail: p.skill.detail, minutes: p.skill.minutes, done: false, href: p.skill.href });
    budget -= p.skill.minutes;
  }
  // 3d. Chủ đề từ vựng mới khi không còn nhiều thẻ phải ôn.
  if ((p.vocabToday ?? 0) > 0) {
    items.push({ key: "topic", label: "Từ vựng theo chủ đề", detail: "Đã kiểm tra một chủ đề", minutes: 0, done: true, href: "/practice/vocab" });
  } else if (p.topic && p.dueCards < 10 && budget >= 5) {
    items.push({ key: "topic", label: "Từ vựng theo chủ đề", detail: p.topic.title, minutes: 5, done: false, href: p.topic.href });
    budget -= 5;
  }
  // 4. Bài nộp tuần: cuối tuần (còn 3 ngày trở xuống) thì luôn có trong kế hoạch, đầu tuần chỉ khi dư thời gian.
  if (p.output) {
    if (p.output.today) {
      items.push({ key: "output", label: "Bài nộp tuần", detail: "Đã nộp, xem nhận xét", minutes: 0, done: true, href: "/week" });
    } else if (!p.output.submitted && (p.output.daysLeft <= 3 || budget >= 10)) {
      const detail = p.output.daysLeft <= 1 ? "Hạn hôm nay: một bài Nói hoặc Viết hoàn chỉnh" : `Một bài Nói hoặc Viết hoàn chỉnh, còn ${p.output.daysLeft} ngày`;
      items.push({ key: "output", label: "Bài nộp tuần", detail, minutes: 15, done: false, href: "/week" });
      budget -= 15;
    }
  } else if (budget >= 10 && p.writeThisWeek === 0) {
    items.push({ key: "write", label: "Viết một bài ngắn", detail: "Mỗi tuần một bài, có chấm", minutes: 15, done: false, href: "/practice/writing" });
    budget -= 15;
  }
  // 4b. Hội thoại nhập vai: luyện phản xạ giao tiếp, khi còn dư thời gian.
  if ((p.roleplayToday ?? 0) > 0) {
    items.push({ key: "roleplay", label: "Hội thoại nhập vai", detail: "Đã làm hôm nay", minutes: 0, done: true, href: "/practice/roleplay" });
  } else if (p.roleplay && budget >= 8) {
    items.push({ key: "roleplay", label: "Hội thoại nhập vai", detail: p.roleplay.title, minutes: 4, done: false, href: p.roleplay.href });
    budget -= 4;
  }
  if (budget >= 3) {
    items.push({ key: "speak", label: "Luyện Nói", detail: p.stage >= 3 ? "Trả lời 2 câu hỏi IELTS" : "Đọc to 5 câu mẫu", minutes: Math.min(5, budget),
      done: p.speakToday >= (p.stage >= 3 ? 2 : 5), href: "/practice/speaking" });
  }
  return items;
}
