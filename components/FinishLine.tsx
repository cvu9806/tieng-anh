import { addDays, dayOf } from "@/lib/dates";
import { hoursToTarget, humanDuration, minutesNeeded, weeksFor } from "@/lib/plan";

/** Thẻ "Về đích": nói thật thời gian còn lại theo nhịp học thực tế, và số phút cần nếu có ngày thi. */
export default function FinishLine({
  stage, targetBand, goalMinutes, minutes28, activeDays28, doneFraction, examDate,
}: { activeDays28: number; stage: number; targetBand: number; goalMinutes: number; minutes28: number; doneFraction: number; examDate: string | null }) {
  const hours = Math.max(0, Math.round(hoursToTarget(stage, targetBand, doneFraction)));
  // Chỉ dùng nhịp thực tế khi đã học ít nhất 7 ngày trong 4 tuần qua; người mới dùng mục tiêu đã đặt.
  const actualPerDay = activeDays28 >= 7 ? Math.round(minutes28 / 24) : 0; // 4 tuần × 6 ngày
  const pace = actualPerDay > 0 ? actualPerDay : goalMinutes;
  const weeks = weeksFor(hours, pace);
  const eta = addDays(dayOf(), weeks * 7);
  let examLine: string | null = null;
  if (examDate) {
    const daysLeft = Math.round((new Date(examDate).getTime() - new Date(dayOf()).getTime()) / 86400_000);
    if (daysLeft > 0) {
      const need = minutesNeeded(hours, Math.max(1, daysLeft / 7));
      examLine = need > 240
        ? `Còn ${daysLeft} ngày tới ngày thi: cần hơn 4 giờ mỗi ngày. Nên cân nhắc dời ngày thi hoặc hạ mốc band tạm thời.`
        : `Còn ${daysLeft} ngày tới ngày thi: cần khoảng ${need} phút mỗi ngày.`;
    }
  }
  if (hours === 0) {
    return (
      <div className="card orange">
        <h3>Bạn đã qua các chặng tới band {targetBand.toFixed(1)}</h3>
        <p className="small" style={{ marginBottom: 0 }}>Làm một <a href="/mock">đề thi thử</a> đủ 4 kỹ năng để kiểm chứng. Muốn đi xa hơn, nâng band mục tiêu trong <a href="/settings">Cài đặt</a>.</p>
      </div>
    );
  }
  return (
    <div className="card orange">
      <h3>Về đích band {targetBand.toFixed(1)}</h3>
      <p className="small" style={{ marginBottom: 6 }}>
        Còn khoảng <b>{hours} giờ</b> học. {actualPerDay > 0 ? `Theo nhịp 4 tuần qua (${actualPerDay} phút/ngày)` : `Theo mục tiêu ${goalMinutes} phút/ngày`},
        bạn sẽ tới nơi sau khoảng <b>{humanDuration(weeks)}</b> (khoảng {eta.slice(5, 7)}/{eta.slice(0, 4)}).
      </p>
      {examLine && <p className="small" style={{ marginBottom: 6 }}>{examLine}</p>}
      <p className="tiny muted" style={{ marginBottom: 0 }}>Ước tính theo số giờ thường cần cho từng chặng, gồm cả nghe, đọc, nói thêm ngoài app; riêng bài học trong app ngắn hơn nhiều. Học đều mỗi ngày quan trọng hơn học dồn.</p>
    </div>
  );
}
