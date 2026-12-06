import { dayOf } from "@/lib/dates";

const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export default function WeekDots({ days }: { days: { day: string; xp: number; frozen?: boolean }[] }) {
  const today = dayOf();
  return (
    <div className="week">
      {days.map((d) => {
        const dow = new Date(d.day + "T00:00:00Z").getUTCDay();
        const on = d.xp > 0;
        return (
          <div key={d.day} className="d">
            {DOW[dow]}
            <div className={`dot${on ? " on" : ""}${d.frozen && !on ? " frozen" : ""}${d.day === today ? " today" : ""}`}
              title={d.frozen && !on ? "Đã dùng thẻ đóng băng" : undefined}>{on ? "✓" : d.frozen ? "❄" : ""}</div>
          </div>
        );
      })}
    </div>
  );
}
