import Link from "next/link";
import Shell from "@/components/Shell";
import WeekDots from "@/components/WeekDots";
import NewBadges from "@/components/NewBadges";
import { requireUser } from "@/lib/auth";
import { exercisesOf, freezesLeft, lastDays, openMistakes, sourceTitle, userAchievements } from "@/lib/learning";
import { correctText } from "@/lib/grade";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { todayPlan } from "@/lib/todayPlan";

export const dynamic = "force-dynamic";

export default async function Today() {
  const u = await requireUser();
  const { streak, doneToday, act, goal, next, stage, ready, noContent, week, out, outLeft, outStreak, plan } = todayPlan(u);
  const pct = Math.min(100, Math.round((act.minutes / goal) * 100));
  const mistakes = openMistakes(u.id, 3);
  const planDone = plan.filter((p) => p.done).length;
  const firstOpen = plan.find((p) => !p.done);
  const fresh = userAchievements(u.id).filter((a) => !a.seen).map((a) => ACHIEVEMENTS.find((x) => x.code === a.code)!).filter(Boolean);
  const freezes = freezesLeft(u.id);

  return (
    <Shell>
      <div className="topbar">
        <div>
          <p className="muted small" style={{ marginBottom: 0 }}>{stage.name}</p>
          <h1 style={{ marginBottom: 0 }}>Chào {u.name}</h1>
        </div>
        <Link href="/progress" className="streak" aria-label={`Chuỗi ${streak} ngày, ${freezes} thẻ đóng băng`}>
          🔥 {streak}{freezes > 0 && <span className="small" style={{ color: "#3b7bc4", marginLeft: 6 }}>❄{freezes}</span>}
        </Link>
      </div>

      {fresh.length > 0 && <NewBadges badges={fresh.map((b) => ({ icon: b.icon, title: b.title, desc: b.desc }))} />}

      <div className="card blue">
        <div className="row between">
          <span className="small muted">Hôm nay · {act.minutes}/{goal} phút</span>
          <span className="small">{planDone}/{plan.length} việc</span>
        </div>
        <div className="progress" style={{ margin: "8px 0 14px" }}><span style={{ width: `${plan.length ? (planDone / plan.length) * 100 : pct}%` }} /></div>
        {firstOpen ? (
          <>
            <p className="small muted" style={{ marginBottom: 2 }}>Việc tiếp theo · khoảng {Math.max(1, firstOpen.minutes)} phút</p>
            <h2 style={{ color: "#fff" }}>{firstOpen.label}: {firstOpen.detail}</h2>
            <Link href={firstOpen.href} className="btn white block" style={{ marginTop: 8 }}>Bắt đầu</Link>
          </>
        ) : noContent && plan.length === 0 ? (
          <>
            <h2 style={{ color: "#fff" }}>Nội dung chặng {stage.id} đang soạn</h2>
            <p className="small muted">Hôm nay bạn luyện Nói hoặc Viết nhé.</p>
            <Link href="/practice" className="btn white block">Vào Luyện</Link>
          </>
        ) : (
          <>
            <h2 style={{ color: "#fff" }}>Xong kế hoạch hôm nay! 🎉</h2>
            <p className="small muted" style={{ marginBottom: 8 }}>Học thêm thì tốt, nhưng nghỉ đúng lúc giúp mai quay lại dễ hơn.</p>
            <Link href="/practice" className="btn white block">Luyện thêm</Link>
          </>
        )}
      </div>

      {plan.length > 0 && (
        <div className="card">
          <h3>Kế hoạch hôm nay</h3>
          {plan.map((p) => (
            <Link key={p.key} href={p.href} className={`plan-item${p.done ? " done" : ""}`}>
              <span className="plan-check">{p.done ? "✓" : ""}</span>
              <span className="grow">
                <span className="plan-label" style={{ display: "block", fontWeight: 600 }}>{p.label}</span>
                <span className="tiny muted">{p.detail}</span>
              </span>
              {!p.done && p.minutes > 0 && <span className="tiny muted">{p.minutes} ph</span>}
            </Link>
          ))}
          <p className="tiny muted" style={{ marginTop: 8, marginBottom: 0 }}>Kế hoạch tự chia theo {goal} phút mỗi ngày bạn đã đặt. Ôn trước, học mới sau, để không quên bài cũ.</p>
        </div>
      )}

      {!doneToday && (
        <div className="card orange">
          <div className="row between">
            <div>
              <h3 style={{ marginBottom: 2 }}>Chỉ có 5 phút?</h3>
              <p className="small muted" style={{ marginBottom: 0 }}>Ôn nhanh vài thẻ và một lỗi cũ để giữ chuỗi{streak > 0 ? ` ${streak} ngày` : ""}.</p>
            </div>
            <Link href="/review?quick=1" className="btn orange sm">Ôn 5 phút</Link>
          </div>
        </div>
      )}

      {ready && next && (
        <div className="card">
          <p className="small" style={{ marginBottom: 6 }}>Bạn có thể thi vượt chặng nếu thấy tự tin.</p>
          <Link href={`/stage-test/${stage.id}`} className="small">Làm kiểm tra cuối chặng →</Link>
        </div>
      )}

      <Link href="/week" className="card row" style={{ color: "inherit", display: "flex" }}>
        <span style={{ fontSize: 30 }}>{out ? "🏁" : "📮"}</span>
        <span className="grow">
          <b>Bài nộp tuần</b>{outStreak > 0 && <span className="tiny muted"> · {outStreak} tuần liên tiếp</span>}<br />
          <span className="small muted">{out
            ? `Đã nộp ${out.kind === "write" ? "bài Viết" : "bài Nói"}, band ${out.band_low?.toFixed(1) ?? "–"}. Xem hồ sơ tiến bộ.`
            : `Một bài Nói hoặc Viết hoàn chỉnh mỗi tuần. ${outLeft <= 1 ? "Hạn hôm nay!" : `Còn ${outLeft} ngày.`}`}</span>
        </span>
        <span className="muted">›</span>
      </Link>

      {mistakes.length > 0 && (
        <div className="card">
          <h3>Lỗi bạn hay gặp</h3>
          {mistakes.slice(0, 2).map((m) => {
            const ex = exercisesOf(m.source)[m.ex_index];
            return ex ? (
              <div key={m.id} className="example small">
                <p className="muted tiny" style={{ marginBottom: 2 }}>{sourceTitle(m.source)} · sai {m.times} lần</p>
                <p style={{ marginBottom: 0 }}>Bạn chọn <s>{m.user_answer}</s> → đúng là <b>{correctText(ex)}</b></p>
              </div>
            ) : null;
          })}
          <div className="row between"><Link href="/mistakes" className="small">Mở Sổ lỗi →</Link><Link href="/mistakes/week" className="small">Luyện lỗi của tuần →</Link></div>
        </div>
      )}

      <div className="card">
        <div className="row between">
          <h3 style={{ marginBottom: 0 }}>Tuần này</h3>
          <span className="small muted">{week.days}/6 ngày · {week.minutes}/{goal * 6} phút</span>
        </div>
        <WeekDots days={lastDays(u.id, 7)} />
        <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>
          {week.days >= 6 ? "Đạt mục tiêu tuần! Tuần sau giữ nhịp này nhé." :
            `Mục tiêu 6 ngày một tuần, nghỉ 1 ngày. ${freezes > 0 ? `Lỡ nghỉ thêm một ngày thì ❄ thẻ đóng băng (còn ${freezes}) tự giữ chuỗi cho bạn.` : "Chuỗi 7 ngày được thưởng một thẻ đóng băng."}`}
        </p>
      </div>
    </Shell>
  );
}
