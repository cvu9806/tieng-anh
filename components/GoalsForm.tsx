import { saveGoals } from "@/app/actions";
import PaceHint from "./PaceHint";

export default function GoalsForm({ defaults, back, stage = 0 }: { stage?: number; defaults?: { target_band: number | null; minutes_per_day: number | null; exam_date: string | null; reminder_time: string | null }; back?: string }) {
  return (
    <form action={saveGoals} className="card">
      {back && <input type="hidden" name="back" value={back} />}
      <div className="field">
        <label htmlFor="target_band">Band IELTS mục tiêu</label>
        <select id="target_band" name="target_band" defaultValue={String(defaults?.target_band ?? 6.5)}>
          {[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="minutes_per_day">Mỗi ngày bạn học được bao lâu?</label>
        <select id="minutes_per_day" name="minutes_per_day" defaultValue={String(defaults?.minutes_per_day ?? 15)}>
          <option value="5">5 phút (rất bận)</option>
          <option value="15">15 phút</option>
          <option value="30">30 phút</option>
          <option value="60">60 phút (nghiêm túc)</option>
          <option value="90">90 phút (tăng tốc)</option>
        </select>
        <PaceHint selectId="minutes_per_day" stage={stage} />
      </div>
      <div className="field">
        <label htmlFor="exam_date">Ngày thi dự kiến (không bắt buộc)</label>
        <input id="exam_date" name="exam_date" type="date" defaultValue={defaults?.exam_date ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="reminder_time">Giờ nhắc học mỗi ngày</label>
        <input id="reminder_time" name="reminder_time" type="time" defaultValue={defaults?.reminder_time ?? "21:00"} />
        <p className="tiny muted" style={{ marginTop: 6 }}>Bản MVP chỉ lưu giờ nhắc; gửi nhắc qua email, Zalo sẽ làm ở đợt sau.</p>
      </div>
      <button className="btn block" style={{ marginTop: 18 }}>{back ? "Lưu" : "Tiếp: làm bài xếp chặng"}</button>
    </form>
  );
}
