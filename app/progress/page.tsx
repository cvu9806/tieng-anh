import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { countCards, doneLessons, freezesLeft, getStreak, lastDays, skillAccuracy, totals, userAchievements } from "@/lib/learning";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { STAGES, stageById } from "@/content/stages";
import { LESSONS } from "@/content/lessons";
import { all, one } from "@/lib/db";
import FinishLine from "@/components/FinishLine";
import { memoryStats } from "@/lib/review";
import { addDays, dayOf } from "@/lib/dates";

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
  const totalHours = STAGES.reduce((a, x) => a + x.hours, 0);
  const passedHours = STAGES.filter((x) => x.id < s.id).reduce((a, x) => a + x.hours, 0);

  return (
    <Shell>
      <div className="topbar">
        <h1 style={{ marginBottom: 0 }}>Tiến bộ</h1>
        <Link href="/settings" className="small">Cài đặt</Link>
      </div>

      <div className="card blue">
        <p className="small muted" style={{ marginBottom: 2 }}>Trình độ ước tính hiện tại</p>
        <h2 style={{ color: "#fff", marginBottom: 2 }}>Band {s.band}</h2>
        <p className="small muted">{s.name} · mục tiêu {u.target_band?.toFixed(1) ?? "?"}</p>
        <div className="progress"><span style={{ width: `${Math.max(3, (passedHours / totalHours) * 100)}%` }} /></div>
        <p className="tiny muted" style={{ marginTop: 6, marginBottom: 0 }}>Đã qua {passedHours}/{totalHours} giờ của lộ trình. Band hiển thị theo khoảng vì đây là ước tính, chưa phải điểm thi.</p>
      </div>

      <FinishLine stage={s.id} targetBand={u.target_band ?? 6.5} goalMinutes={u.minutes_per_day ?? 15} minutes28={r28.m} activeDays28={r28.d}
        doneFraction={doneFraction} examDate={u.exam_date} />

      <Link href="/mock" className="card row" style={{ color: "inherit", display: "flex" }}>
        <span style={{ fontSize: 28 }}>📝</span>
        <span className="grow"><b>Thi thử IELTS</b><br />
          <span className="small muted">{mocks.length
            ? `Gần nhất: band ${mocks[0].overall?.toFixed(1) ?? "–"}${mocks.length > 1 ? ` · trước đó ${mocks.slice(1).map((m) => m.overall?.toFixed(1) ?? "–").join(", ")}` : ""}`
            : "Chưa làm đề nào. Làm một đề để biết band thật của bạn."}</span>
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
