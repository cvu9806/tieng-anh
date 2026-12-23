"use client";
import { useState, useTransition } from "react";
import type { TestItem } from "@/content/types";
import { isCorrect, type Answer } from "@/lib/grade";
import { MAX_QUESTIONS, nextItem, type PlacementStep } from "@/lib/placement";
import { submitPlacement } from "@/app/actions";
import { newSalt } from "@/lib/options";
import ExerciseView, { KIND_LABEL } from "./ExerciseView";

type SR = { id: string; label: string; start: number };

export default function PlacementTest({ bank, selfReport }: { bank: TestItem[]; selfReport: SR[] }) {
  const [sr, setSr] = useState<SR | null>(null);
  const [history, setHistory] = useState<PlacementStep[]>([]);
  const [answers, setAnswers] = useState<{ index: number; answer: Answer }[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [value, setValue] = useState<Answer>(null);
  const [pending, start] = useTransition();
  const [salt, setSalt] = useState("");

  if (!sr) {
    return (
      <div>
        <h1 style={{ marginTop: 6 }}>Bạn đang ở mức nào?</h1>
        <p className="muted">Chọn câu gần đúng nhất. Bài kiểm tra sẽ bắt đầu từ mức đó rồi tự điều chỉnh: làm đúng thì câu khó lên, sai thì dễ xuống. Tối đa {MAX_QUESTIONS} câu, khoảng 10 phút. Câu nào không biết cứ chọn “Bỏ qua”.</p>
        <div className="opts" style={{ marginTop: 16 }}>
          {selfReport.map((s) => (
            <button key={s.id} className="opt" onClick={() => {
              setSr(s);
              setSalt(newSalt());
              setCurrent(nextItem(bank, s.start, [], Math.random));
            }}>{s.label}</button>
          ))}
        </div>
      </div>
    );
  }

  const finish = (ans: typeof answers) => start(() => submitPlacement(ans, sr.id));

  const commit = (a: Answer) => {
    if (current === null) return;
    const step = { index: current, correct: a !== null && isCorrect(bank[current], a) };
    const h = [...history, step];
    const ans = [...answers, { index: current, answer: a }];
    setHistory(h);
    setAnswers(ans);
    setValue(null);
    const nx = nextItem(bank, sr.start, h, Math.random);
    if (nx === null) finish(ans);
    else setCurrent(nx);
  };

  if (current === null || pending) {
    return <div className="card center" style={{ marginTop: 40 }}><h2>Đang tính chặng phù hợp...</h2></div>;
  }
  const item = bank[current];
  const hasValue = value !== null && String(value).trim() !== "";
  return (
    <div>
      <div className="row" style={{ margin: "10px 0 14px" }}>
        <div className="progress grow"><span style={{ width: `${(history.length / MAX_QUESTIONS) * 100}%` }} /></div>
        <span className="small muted">{history.length + 1}/{MAX_QUESTIONS}</span>
      </div>
      <span className="tag">{KIND_LABEL[item.kind]}</span>
      <ExerciseView key={current} ex={item} salt={salt} value={value} onChange={setValue} />
      <div style={{ marginTop: 24 }}>
        <button className="btn block" disabled={!hasValue} onClick={() => commit(value)}>Trả lời</button>
        <button className="btn ghost block" style={{ marginTop: 10 }} onClick={() => commit(null)}>Bỏ qua, tôi không biết</button>
      </div>
    </div>
  );
}
