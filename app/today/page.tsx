import Link from "next/link";
import Shell from "@/components/Shell";
import WeekDots from "@/components/WeekDots";
import { requireUser } from "@/lib/auth";
import { countDue, exercisesOf, getStreak, lastDays, nextLesson, openMistakes, sourceTitle, stageComplete, todayActivity } from "@/lib/learning";
import { stageById } from "@/content/stages";
import { STAGE_TESTS } from "@/content/stageTests";
import { lessonsOfStage } from "@/content/lessons";
import { correctText } from "@/lib/grade";

export const dynamic = "force-dynamic";

export default async function Today() {
  const u = await requireUser();
  const { streak, doneToday } = getStreak(u.id);
  const act = todayActivity(u.id);
  const goal = u.minutes_per_day ?? 15;
  const pct = Math.min(100, Math.round((act.minutes / goal) * 100));
  const next = nextLesson(u);
  const due = countDue(u.id);
  const mistakes = openMistakes(u.id, 50);
  const stage = stageById(u.stage ?? 0);
  const ready = stageComplete(u, stage.id) && !!STAGE_TESTS[stage.id];
  const noContent = lessonsOfStage(stage.id).length === 0;

  return (
    <Shell>
      <div className="topbar">
        <div>
          <p className="muted small" style={{ marginBottom: 0 }}>{stage.name}</p>
          <h1 style={{ marginBottom: 0 }}>Chào {u.name}</h1>
        </div>
        <Link href="/progress" className="streak" aria-label={`Chuỗi ${streak} ngày`}>🔥 {streak}</Link>
      </div>

      <div className="card blue">
        <div className="row between">
          <span className="small muted">Mục tiêu hôm nay</span>
          <span className="small">{act.minutes}/{goal} phút</span>
        </div>
        <div className="progress" style={{ margin: "8px 0 14px" }}><span style={{ width: `${pct}%` }} /></div>
        {next ? (
          <>
            <p className="small muted" style={{ marginBottom: 2 }}>Bài tiếp theo · {next.minutes} phút</p>
            <h2 style={{ color: "#fff" }}>{next.title}</h2>
            <Link href={`/lesson/${next.id}`} className="btn white block" style={{ marginTop: 8 }}>Học tiếp</Link>
          </>
        ) : ready ? (
          <>
            <h2 style={{ color: "#fff" }}>Bạn đã học xong {stage.name}!</h2>
            <p className="small muted">Làm bài kiểm tra cuối chặng, đạt từ 70% là lên chặng mới.</p>
            <Link href={`/stage-test/${stage.id}`} className="btn white block">Làm kiểm tra cuối chặng</Link>
          </>
        ) : noContent ? (
          <>
            <h2 style={{ color: "#fff" }}>Nội dung chặng {stage.id} đang soạn</h2>
            <p className="small muted">Hôm nay bạn ôn từ vựng, luyện Nói hoặc Viết nhé.</p>
            <Link href="/practice" className="btn white block">Vào Luyện</Link>
          </>
        ) : (
          <>
            <h2 style={{ color: "#fff" }}>Hôm nay xong bài mới rồi</h2>
            <Link href="/path" className="btn white block">Xem lộ trình</Link>
          </>
        )}
      </div>

      {!doneToday && (
        <div className="card orange">
          <div className="row between">
            <div>
              <h3 style={{ marginBottom: 2 }}>Chỉ có 5 phút?</h3>
              <p className="small muted" style={{ marginBottom: 0 }}>Ôn nhanh vài thẻ và một lỗi cũ để giữ chuỗi {streak > 0 ? `${streak} ngày` : "ngày học"}.</p>
            </div>
            <Link href="/review?quick=1" className="btn orange sm">Ôn 5 phút</Link>
          </div>
        </div>
      )}

      <div className="grid2" style={{ marginTop: 12 }}>
        <Link href="/review" className="card" style={{ color: "inherit" }}>
          <p className="tag">Ôn tập</p>
          <p className="stat" style={{ marginBottom: 0 }}>{due}</p>
          <p className="small muted" style={{ marginBottom: 0 }}>thẻ đến hạn</p>
        </Link>
        <Link href="/mistakes" className="card" style={{ color: "inherit", marginTop: 0 }}>
          <p className="tag">Sổ lỗi</p>
          <p className="stat" style={{ marginBottom: 0 }}>{mistakes.length}</p>
          <p className="small muted" style={{ marginBottom: 0 }}>lỗi cần sửa</p>
        </Link>
      </div>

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
          <Link href="/mistakes" className="small">Luyện lại các lỗi →</Link>
        </div>
      )}

      <div className="card">
        <div className="row between"><h3 style={{ marginBottom: 0 }}>7 ngày qua</h3><span className="streak">🔥 {streak} ngày</span></div>
        <WeekDots days={lastDays(u.id, 7)} />
      </div>
    </Shell>
  );
}
