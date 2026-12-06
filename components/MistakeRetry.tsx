"use client";
import { useState, useTransition } from "react";
import type { Exercise } from "@/content/types";
import { correctText, type Answer } from "@/lib/grade";
import { retryMistake } from "@/app/actions";
import ExerciseView from "./ExerciseView";

export default function MistakeRetry({ id, ex, meta }: { id: number; ex: Exercise; meta?: string }) {
  const [value, setValue] = useState<Answer>(null);
  const [res, setRes] = useState<boolean | null>(null);
  const [pending, start] = useTransition();
  const has = value !== null && String(value).trim() !== "";
  return (
    <div className="card">
      {meta && <p className="tiny muted" style={{ marginBottom: 0 }}>{meta}</p>}
      <ExerciseView ex={ex} value={value} onChange={setValue} reveal={res !== null} autoFocus={false} />
      {res === null ? (
        <button className="btn block" style={{ marginTop: 14 }} disabled={!has || pending}
          onClick={() => start(async () => setRes((await retryMistake(id, value)).correct))}>Kiểm tra</button>
      ) : (
        <div className={res ? "ok" : "error"} style={{ marginTop: 14, marginBottom: 0 }}>
          {res ? "Đúng rồi! Lỗi này đã được gạch khỏi sổ." : <>Vẫn chưa đúng. Đáp án: <b>{correctText(ex)}</b>.</>}
          <div className="small" style={{ marginTop: 4, color: "var(--ink)" }}>{ex.explain}</div>
        </div>
      )}
    </div>
  );
}
