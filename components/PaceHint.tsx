"use client";
import { useEffect, useState } from "react";
import { humanDuration, remainingHours, weeksFor } from "@/lib/plan";

/** Hiện ngay thời gian ước tính khi người học đổi số phút mỗi ngày. */
export default function PaceHint({ selectId, stage }: { selectId: string; stage: number }) {
  const [min, setMin] = useState(15);
  useEffect(() => {
    const el = document.getElementById(selectId) as HTMLSelectElement | null;
    if (!el) return;
    const upd = () => setMin(Number(el.value));
    upd();
    el.addEventListener("change", upd);
    return () => el.removeEventListener("change", upd);
  }, [selectId]);
  const hours = remainingHours(stage);
  return (
    <p className="tiny" style={{ marginTop: 6, color: "var(--orange-ink)" }}>
      Nói thật: từ {stage === 0 ? "con số 0" : `chặng ${stage}`} tới 8.5+ cần khoảng {hours} giờ học.
      Với {min} phút mỗi ngày (6 ngày một tuần) là khoảng <b>{humanDuration(weeksFor(hours, min))}</b>.
      Mốc gần hơn như 6.5 sẽ tới sớm hơn nhiều.
    </p>
  );
}
