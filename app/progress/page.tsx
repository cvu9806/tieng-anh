import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { countCards, doneLessons, freezesLeft, getStreak, lastDays, skillAccuracy, totals, userAchievements } from "@/lib/learning";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { bandGoal, stageById } from "@/content/stages";
import { LESSONS, lessonsOfStage } from "@/content/lessons";
import { mockBandRange } from "@/lib/mock";
import { all, one } from "@/lib/db";
import FinishLine from "@/components/FinishLine";
import { memoryStats } from "@/lib/review";
import { addDays, dayOf } from "@/lib/dates";
import { skillDetails } from "@/lib/learning";
import { typeStats, weakestType, WEAK_RATE, type TypeStat } from "@/lib/skillPick";
import { TYPE_TIPS, type ReadingType } from "@/content/readingTips";
import { READING } from "@/content/reading";
import { LISTENING } from "@/content/listening";
import { errorSummary } from "@/lib/errorLog";
import { ERROR_TYPES } from "@/lib/errorTypes";
import { outputStreak, weeklyRows } from "@/lib/weeklyOutput";

export const dynamic = "force-dynamic";

const SKILL: Record<string, string> = { grammar: "Ngữ pháp", vocab: "Từ vựng", listening: "Nghe", reading: "Đọc", speaking: "Nói", writing: "Viết" };
const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export default async function Progress() {
  const u = await requireUser();
  const { streak } = getStreak(u.id);
  const t = totals(u.id);
  const days = lastDays(u.id, 7);
  const maxMin = Math.max(u.minutes_per_day ?? 15, ...days.map((d) => d.minutes));
  const done = doneLessons(u.id);
  const cards = countCards(u.id);
  const mem = memoryStats(u.id);
  const acc = skillAccuracy(u.id);
  const errs = errorSummary(u.id).slice(0, 4);
  const outs = weeklyRows(u.id, 8);
  const oStreak = outputStreak(u.id);
  const rs = typeStats(skillDetails(u.id, "read")), ls = typeStats(skillDetails(u.id, "listen"));
  const st = u.stage ?? 0;
  const practiceFor = (kind: "read" | "listen", type: string) => {
    const pool = kind === "read" ? READING : LISTENING;
    const it = pool.filter((x) => x.stage <= Math.max(st, 1) && x.sections.some((s) => s.type === type)).sort((a, b) => b.stage - a.stage)[0];
    return it ? (kind === "read" ? `/practice/reading/${it.id}` : `/practice/listening/tests/${it.id}`) : null;
  };
  const typeRows = (label: string, kind: "read" | "listen", stats: TypeStat[]) => {
    if (!stats.length) return null;
    const weak = weakestType(stats);
    const href = weak ? practiceFor(kind, weak.type) : null;
    return (
      <div style={{ marginTop: 10 }}>
        <p className="small" style={{ margin: "0 0 6px" }}><b>{label}</b></p>
        {stats.map((x) => {
          const r = x.right / x.total;
          return (
            <div key={x.type} className="row" style={{ gap: 8, marginBottom: 6 }}>
              <span className="small grow">{TYPE_TIPS[x.type as ReadingType]?.name ?? x.type}</span>
              <div className="progress" style={{ width: 90 }}><span style={{ width: `${r * 100}%`, background: r < WEAK_RATE ? "var(--orange, #E07A2E)" : undefined }} /></div>
              <span className="tiny muted" style={{ width: 70, textAlign: "right" }}>{Math.round(r * 100)}% · {x.total} câu</span>
            </div>
          );
        })}
        {weak && href && <Link href={href} className="btn ghost block" style={{ marginTop: 6 }}>Luyện dạng yếu: {TYPE_TIPS[weak.type as ReadingType]?.name ?? weak.type}</Link>}
      </div>
    );
  };
  const s = stageById(u.stage ?? 0);
  const writings = all<{ band_low: number; band_high: number; created_at: string }>(
    "SELECT band_low, band_high, created_at FROM writings WHERE user_id = ? ORDER BY id DESC LIMIT 3", u.id);
  const r28 = one<{ m: number; d: number }>("SELECT COALESCE(SUM(minutes),0) AS m, COUNT(*) AS d FROM activity WHERE user_id = ? AND day > ? AND xp > 0", u.id, addDays(dayOf(), -28)) ?? { m: 0, d: 0 };
  // Mỗi chặng hiện mới có bài mẫu, nên chưa trừ phần đã học trong chặng (tránh ước tính quá lạc quan).
  const doneFraction = 0;
  const mocks = all<{ overall: number | null; finished_at: string }>(
    "SELECT overall, finished_at FROM mock_attempts WHERE user_id = ? AND finished_at IS NOT NULL ORDER BY id DESC LIMIT 5", u.id);
  const got = new Set(userAchievements(u.id).map((a) => a.code));
  const freezes = freezesLeft(u.id);
  // Band chỉ lấy từ đề thi thử đủ 4 kỹ năng. Chặng đang học là vị trí trên lộ trình, không phải band của người học.
  const lastFull = mocks.find((m) => m.overall != null);
  const band = lastFull ? mockBandRange(lastFull.overall!) : null;
  const stageLessons = lessonsOfStage(s.id);
  const stageDone = stageLessons.filter((l) => done.has(l.id)).length;

  return (
    <Shell>
      <div className="topbar">
        <h1 style={{ marginBottom: 0 }}>Tiến bộ</h1>
        <Link href="/settings" className="small">Cài đặt</Link>
      </div>

      <div className="card blue">
        <p className="small muted" style={{ marginBottom: 2 }}>Bạn đang học</p>
        <h2 style={{ color: "#fff", marginBottom: 2 }}>{s.name}</h2>
        <p className="small muted">Chặng này: {bandGoal(s)} · mục tiêu của bạn: {u.target_band?.toFixed(1) ?? "?"}</p>
        <div className="progress"><span style={{ width: `${Math.max(3, (stageDone / Math.max(1, stageLessons.length)) * 100)}%` }} /></div>
        <p className="tiny muted" style={{ marginTop: 6, marginBottom: 0 }}>Đã xong {stageDone}/{stageLessons.length} bài học của chặng.</p>
      </div>

      <FinishLine stage={s.id} targetBand={u.target_band ?? 6.5} goalMinutes={u.minutes_per_day ?? 15} minutes28={r28.m} activeDays28={r28.d}
        doneFraction={doneFraction} examDate={u.exam_date} />

      <Link href="/mock" className="card row" style={{ color: "inherit", display: "flex" }}>
        <span style={{ fontSize: 28 }}>📝</span>
        <span className="grow"><b>{band ? `Band ước tính: ${band.low.toFixed(1)} – ${band.high.toFixed(1)}` : "Chưa có band ước tính"}</b><br />
          <span className="small muted">{band
            ? `Theo đề thi thử ngày ${lastFull!.finished_at.slice(8, 10)}/${lastFull!.finished_at.slice(5, 7)}.${mocks.length > 1 ? ` Các lần gần đây: ${mocks.map((m) => m.overall?.toFixed(1) ?? "–").join(", ")}.` : ""} Đề rút gọn nên chưa phải điểm thi thật.`
            : s.id < 4 ? "Band có ý nghĩa từ Chặng 4. Khi đó làm một đề thi thử đủ 4 kỹ năng để biết mình ở đâu."
            : "Làm một đề thi thử đủ 4 kỹ năng (Nghe, Đọc, Viết, Nói) để biết mình đang ở đâu."}</span>
        </span>
        <span className="muted">›</span>
      </Link>

      <div className="grid2" style={{ marginTop: 12 }}>
        <div className="card"><p className="tag">Chuỗi</p><p className="stat" style={{ marginBottom: 0 }}>🔥 {streak}</p><p className="small muted" style={{ marginBottom: 0 }}>ngày liên tiếp</p></div>
        <div className="card" style={{ marginTop: 0 }}><p className="tag">Thời gian</p><p className="stat" style={{ marginBottom: 0 }}>{Math.round(t.minutes / 6) / 10}h</p><p className="small muted" style={{ marginBottom: 0 }}>{t.days} ngày có học</p></div>
        <div className="card" style={{ marginTop: 0 }}><p className="tag">Bài học</p><p className="stat" style={{ marginBottom: 0 }}>{done.size}</p><p className="small muted" style={{ marginBottom: 0 }}>/{LESSONS.length} bài mẫu</p></div>
        <div className="card" style={{ marginTop: 0 }}><p className="tag">Từ vựng</p><p className="stat" style={{ marginBottom: 0 }}>{cards.n}</p><p className="small muted" style={{ marginBottom: 0 }}>{cards.mature ?? 0} từ nhớ lâu</p></div>
      </div>

      <div className="card">
        <div className="row between"><h3 style={{ margin: 0 }}>Trí nhớ bài cũ</h3><Link href="/how" className="small">Cách tính</Link></div>
        {mem.lessons === 0 ? (
          <p className="small muted" style={{ marginBottom: 0 }}>Học xong bài đầu tiên, bài sẽ vào lịch ôn ngắt quãng.</p>
        ) : (
          <>
            <p className="small" style={{ margin: "6px 0" }}>
              <b>{mem.strong}</b>/{mem.lessons} bài đã nhớ lâu (giãn lịch ôn từ 3 tuần trở lên)
              {mem.recall !== null && <> · nhớ lại đúng <b>{Math.round(mem.recall * 100)}%</b> trong 30 ngày qua</>}
            </p>
            <div className="progress"><span style={{ width: `${(mem.strong / mem.lessons) * 100}%` }} /></div>
            {mem.due > 0 && <Link href="/practice/mixed" className="btn ghost block" style={{ marginTop: 10 }}>Ôn {mem.due} bài đến hạn</Link>}
          </>
        )}
      </div>

      <div className="card">
        <h3 style={{ margin: 0 }}>Đọc và Nghe theo dạng câu</h3>
        {rs.length === 0 && ls.length === 0 ? (
          <p className="small muted" style={{ marginBottom: 0 }}>Làm vài bài <Link href="/practice/reading">Luyện Đọc</Link> hoặc <Link href="/practice/listening/tests">Luyện Nghe</Link> để biết dạng câu nào bạn hay sai.</p>
        ) : (
          <>
            {typeRows("Đọc", "read", rs)}
            {typeRows("Nghe", "listen", ls)}
            <p className="tiny muted" style={{ margin: "8px 0 0" }}>Dạng đúng dưới {Math.round(WEAK_RATE * 100)}% (từ 4 câu trở lên) được ưu tiên trong kế hoạch Hôm nay.</p>
          </>
        )}
      </div>

      <div className="card">
        <div className="row between"><h3 style={{ margin: 0 }}>Bài nộp tuần</h3><Link href="/week" className="small">Hồ sơ</Link></div>
        {outs.length === 0 ? (
          <p className="small muted" style={{ marginBottom: 0 }}>Chưa có bài nào. <Link href="/week">Nộp bài đầu tiên</Link> để có mốc so sánh.</p>
        ) : (
          <p className="small" style={{ margin: "6px 0 0" }}>
            {outs.length} bài gần đây · {oStreak} tuần liên tiếp · bài mới nhất band {outs[0].band_low?.toFixed(1) ?? "–"}
            {outs.length > 1 && outs[outs.length - 1].band_low != null ? ` (bài cũ nhất trong danh sách: ${outs[outs.length - 1].band_low!.toFixed(1)})` : ""}
          </p>
        )}
      </div>

      {errs.length > 0 && (
        <div className="card">
          <div className="row between"><h3 style={{ margin: 0 }}>Lỗi hay gặp (4 tuần)</h3><Link href="/mistakes/week" className="small">Luyện</Link></div>
          {errs.map((e) => (
            <div key={e.type} className="row" style={{ gap: 8, marginTop: 8 }}>
              <span className="small grow">{ERROR_TYPES[e.type].icon} {ERROR_TYPES[e.type].name}</span>
              <span className="tiny muted">{e.total} lỗi{e.open ? ` · ${e.open} chưa sửa` : " · đã sửa hết"}</span>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>Phút học 7 ngày qua</h3>
        <div className="bars" role="img" aria-label="Biểu đồ phút học 7 ngày">
          {days.map((d) => <div key={d.day} className="bar" style={{ height: `${(d.minutes / maxMin) * 100}%` }} title={`${d.minutes} phút`} />)}
        </div>
        <div className="bars" style={{ height: "auto", marginTop: 0 }}>
          {days.map((d) => <div key={d.day} className="lbl">{DOW[new Date(d.day + "T00:00:00Z").getUTCDay()]}</div>)}
        </div>
      </div>

      <div className="card">
        <h3>Độ chính xác theo kỹ năng</h3>
        {acc.length === 0 ? <p className="small muted">Học vài bài để thấy điểm mạnh, điểm yếu.</p> : acc.map((a) => (
          <div key={a.skill} style={{ marginTop: 10 }}>
            <div className="row between small"><span>{SKILL[a.skill] ?? a.skill}</span><span>{Math.round(a.acc * 100)}%</span></div>
            <div className="progress"><span style={{ width: `${a.acc * 100}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="row between"><h3 style={{ marginBottom: 0 }}>Huy hiệu</h3><span className="small muted">{got.size}/{ACHIEVEMENTS.length}</span></div>
        <div className="badge-grid" style={{ marginTop: 10 }}>
          {ACHIEVEMENTS.map((a) => (
            <div key={a.code} className={`badge${got.has(a.code) ? "" : " locked"}`} title={a.desc}>
              <div className="ic">{a.icon}</div>
              <div className="t">{a.title}</div>
              <div className="tiny muted">{a.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>❄ Thẻ đóng băng: {freezes}</h3>
        <p className="small muted" style={{ marginBottom: 0 }}>Lỡ nghỉ một ngày, thẻ tự dùng để giữ chuỗi khi bạn quay lại. Mỗi chuỗi 7 ngày được thưởng một thẻ, giữ tối đa 2 thẻ.</p>
      </div>

      {writings.length > 0 && (
        <div className="card">
          <h3>Bài Viết gần đây</h3>
          {writings.map((w, i) => <p key={i} className="small" style={{ marginBottom: 4 }}>{w.created_at.slice(0, 10)} · band ước tính {w.band_low}–{w.band_high}</p>)}
        </div>
      )}

      <div className="row" style={{ marginTop: 16 }}>
        <Link href="/pricing" className="btn ghost grow">Gói và giá</Link>
        <Link href="/placement?retake=1" className="btn ghost grow">Xếp chặng lại</Link>
      </div>
    </Shell>
  );
}
