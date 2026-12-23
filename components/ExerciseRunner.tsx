"use client";
import { useState, useTransition } from "react";
import type { Exercise } from "@/content/types";
import { correctText, isCorrect, type Answer } from "@/lib/grade";
import { newSalt } from "@/lib/options";
import ExerciseView, { KIND_LABEL } from "./ExerciseView";

export type RunnerResult = { correct: number; total: number; score: number };

/**
 * Chạy lần lượt các câu: chọn → Kiểm tra (phản hồi ngay) → Tiếp.
 * Chỉ dựng sau khi người học bấm bắt đầu (không dựng ở server), nên tạo hạt giống ngẫu nhiên ngay tại đây được.
 * Hết câu thì gửi toàn bộ đáp án cho server chấm lại và ghi nhận.
 */
export default function ExerciseRunner<R extends RunnerResult>({
  exercises, submit, renderDone, feedbackMode = "instant",
}: {
  exercises: Exercise[];
  submit: (answers: Answer[]) => Promise<R>;
  renderDone: (r: R, answers: Answer[]) => React.ReactNode;
  feedbackMode?: "instant" | "exam";
}) {
  const [salt] = useState(newSalt);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>(() => exercises.map(() => null));
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<R | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (result) return <>{renderDone(result, answers)}</>;

  const ex = exercises[i];
  const value = answers[i];
  const hasValue = value !== null && String(value).trim() !== "";
  const ok = checked && isCorrect(ex, value);
  const last = i === exercises.length - 1;

  const setValue = (a: Answer) => setAnswers((prev) => prev.map((x, k) => (k === i ? a : x)));
  const finish = () => start(async () => {
    try { setResult(await submit(answers)); } catch (e) { setErr(e instanceof Error ? e.message : "Có lỗi, thử lại nhé."); }
  });
  const next = () => {
    if (last) finish();
    else { setI(i + 1); setChecked(false); }
  };

  return (
    <div>
      <div className="row" style={{ marginBottom: 14 }}>
        <div className="progress grow"><span style={{ width: `${((i + (checked || feedbackMode === "exam" ? 1 : 0)) / exercises.length) * 100}%` }} /></div>
        <span className="small muted">{i + 1}/{exercises.length}</span>
      </div>
      <span className="tag">{KIND_LABEL[ex.kind]}</span>
      <ExerciseView key={i} ex={ex} salt={salt} value={value} onChange={setValue} reveal={feedbackMode === "instant" && checked} />
      {err && <div className="error" style={{ marginTop: 16 }}>{err}</div>}

      {feedbackMode === "instant" && checked ? (
        <div className={`feedback ${ok ? "right" : "wrong"}`} role="status">
          <h3>{ok ? "Chính xác! 🎉" : "Chưa đúng"}</h3>
          {!ok && <p className="small" style={{ marginBottom: 4 }}>Đáp án: <b>{correctText(ex)}</b></p>}
          <p className="small">{ex.explain}</p>
          <button className={`btn block ${ok ? "green" : ""}`} onClick={next} disabled={pending}>
            {pending ? "Đang chấm..." : last ? "Xem kết quả" : "Tiếp tục"}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: 24 }}>
          {feedbackMode === "instant" ? (
            <button className="btn block" disabled={!hasValue} onClick={() => setChecked(true)}>Kiểm tra</button>
          ) : (
            <button className="btn block" disabled={!hasValue || pending} onClick={next}>
              {pending ? "Đang chấm..." : last ? "Nộp bài" : "Câu tiếp"}
            </button>
          )}
          {feedbackMode === "exam" && !last && (
            <button className="btn ghost block" style={{ marginTop: 10 }} onClick={next}>Bỏ qua câu này</button>
          )}
        </div>
      )}
    </div>
  );
}
