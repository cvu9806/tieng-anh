"use client";
import { useState, useTransition } from "react";
import type { Exercise } from "@/content/types";
import { correctText, type Answer } from "@/lib/grade";
import { retryMistake } from "@/app/actions";
import ExerciseView from "./ExerciseView";

/** salt: đổi theo hạn ôn, để mỗi lần câu quay lại các lựa chọn đứng chỗ khác. */
export default function MistakeRetry({ id, ex, meta, salt }: { id: number; ex: Exercise; meta?: string; salt?: string }) {
  const [value, setValue] = useState<Answer>(null);
  const [res, setRes] = useState<boolean | null>(null);
  const [info, setInfo] = useState<{ resolved: boolean; nextDays: number } | null>(null);
  const [pending, start] = useTransition();
  const has = value !== null && String(value).trim() !== "";
  return (
    <div className="card">
      {meta && <p className="tiny muted" style={{ marginBottom: 0 }}>{meta}</p>}
      <ExerciseView ex={ex} value={value} onChange={setValue} reveal={res !== null} autoFocus={false} salt={salt} />
      {res === null ? (
        <button className="btn block" style={{ marginTop: 14 }} disabled={!has || pending}
          onClick={() => start(async () => { const r = await retryMistake(id, value); setInfo(r); setRes(r.correct); })}>Kiểm tra</button>
      ) : (
        <div className={res ? "ok" : "error"} style={{ marginTop: 14, marginBottom: 0 }}>
          {res
            ? (info?.resolved ? "Đúng rồi! Bạn đã làm đúng 3 lần cách quãng (sau 1, 3 rồi 7 ngày), lỗi này được gạch khỏi sổ." : `Đúng rồi! Câu này sẽ quay lại sau ${info?.nextDays ?? 3} ngày để chắc là bạn nhớ.`)
            : <>Vẫn chưa đúng. Đáp án: <b>{correctText(ex)}</b>. Câu này sẽ quay lại ngày mai.</>}
          <div className="small" style={{ marginTop: 4, color: "var(--ink)" }}>{ex.explain}</div>
        </div>
      )}
    </div>
  );
}
