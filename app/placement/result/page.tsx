import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { bandGoal, stageById, STAGES } from "@/content/stages";
import { lessonsOfStage } from "@/content/lessons";

export default async function PlacementResult() {
  const u = await requireUser();
  const p = one<{ detail: string }>("SELECT detail FROM placements WHERE user_id = ? ORDER BY id DESC LIMIT 1", u.id);
  const d = p ? JSON.parse(p.detail) : {};
  const s = stageById(u.stage ?? 0);
  const hasContent = lessonsOfStage(s.id).length > 0;
  const remainingHours = STAGES.filter((x) => x.id >= s.id).reduce((a, x) => a + x.hours, 0);
  const perWeek = ((u.minutes_per_day ?? 15) * 6) / 60;
  const stageWeeks = Math.ceil(s.hours / Math.max(0.5, perWeek));
  const fullWeeksStd = Math.ceil(remainingHours / 8);
  return (
    <Shell nav={false}>
      <span className="tag">Kết quả xếp chặng</span>
      <div className="card blue" style={{ marginTop: 10 }}>
        <p className="muted small" style={{ marginBottom: 4 }}>Bạn bắt đầu ở</p>
        <h1>{s.name}</h1>
        <p style={{ marginBottom: 0 }}>Trình độ {s.level} · {bandGoal(s)}</p>
      </div>
      {!d.skipped && d.total != null && (
        <div className="card">
          <p style={{ marginBottom: 6 }}>Bạn trả lời đúng <b>{d.correct}/{d.total}</b> câu.</p>
          {d.rawStage > d.stage && (
            <p className="small muted" style={{ marginBottom: 6 }}>Phần đọc, từ vựng và ngữ pháp của bạn tới chặng {d.rawStage}, nhưng phần nghe còn yếu hơn, nên mình xếp bạn ở chặng {d.stage} để nghe theo kịp.</p>
          )}
          <p className="tiny muted" style={{ marginBottom: 0 }}>Bài này đo từ vựng, ngữ pháp, đọc và nghe, chưa đo Nói và Viết.{s.id < 7 && " Thấy chặng này quá dễ thì vào Lộ trình, chọn Thi vượt chặng."}</p>
        </div>
      )}
      <div className="card">
        <h3>Chặng này bạn sẽ học</h3>
        <p className="small">{s.focus}</p>
        <p className="small muted" style={{ marginBottom: 0 }}>Học xong: {s.outcome}</p>
      </div>
      <div className="card orange">
        <p className="small" style={{ marginBottom: 0 }}>
          Với {u.minutes_per_day ?? 15} phút mỗi ngày, 6 ngày mỗi tuần, bạn xong chặng này trong khoảng <b>{stageWeeks} tuần</b>.
          Cả chặng đường tới 8.5+ còn khoảng {remainingHours} giờ học; theo nhịp chuẩn 8 giờ mỗi tuần là khoảng <b>{fullWeeksStd} tuần</b>.
          Đây là ước tính thô, gồm cả thời gian nghe, đọc, nói thêm ngoài app.
        </p>
      </div>
      {!hasContent && (
        <div className="card"><p className="small" style={{ marginBottom: 0 }}>Nội dung chặng {s.id} đang được soạn. Trong lúc chờ, bạn có thể ôn các chặng trước trong Lộ trình và luyện Nói, Viết.</p></div>
      )}
      <a href="/reminder.ics" className="btn ghost block" style={{ marginTop: 16 }}>📅 Thêm nhắc học {u.reminder_time ?? "21:00"} mỗi ngày vào Lịch</a>
      <Link href="/today" className="btn block" style={{ marginTop: 10 }}>Vào học ngay</Link>
      <Link href="/placement?retake=1" className="btn ghost block" style={{ marginTop: 10 }}>Làm lại bài xếp chặng</Link>
    </Shell>
  );
}
