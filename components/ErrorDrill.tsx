"use client";
import Link from "next/link";
import { useState } from "react";
import ExerciseRunner from "./ExerciseRunner";
import { submitErrorDrill } from "@/app/actions";
import type { Exercise } from "@/content/types";
import { ERROR_TYPES, type DrillPick, type ErrorType } from "@/lib/errorTypes";

type Result = { correct: number; total: number; score: number; byType: { type: ErrorType; ok: number; n: number; before: { ok: number; n: number } | null }[] };

export default function ErrorDrill({ picks, exercises }: { picks: DrillPick[]; exercises: Exercise[] }) {
  const [started, setStarted] = useState(false);
  const types = [...new Set(picks.map((p) => p.type))];
  const own = picks.filter((p) => p.own).length;
  if (!started) {
    return (
      <div className="card">
        <h3>{exercises.length} câu cho {types.length} loại lỗi của riêng bạn</h3>
        <ul className="small" style={{ paddingLeft: 18, margin: "8px 0 10px" }}>
          {types.map((t) => <li key={t}>{ERROR_TYPES[t].icon} {ERROR_TYPES[t].name}</li>)}
        </ul>
        <p className="small muted">{own} câu bạn từng làm sai, {exercises.length - own} câu mới cùng loại lỗi. Làm đúng cả câu mới mới chắc là bạn đã nắm quy tắc, không chỉ nhớ đáp án.</p>
        <button className="btn block" onClick={() => setStarted(true)}>Bắt đầu</button>
      </div>
    );
  }
  return (
    <ExerciseRunner<Result>
      exercises={exercises}
      submit={(answers) => submitErrorDrill(picks, answers)}
      renderDone={(r) => (
        <div>
          <div className="card center">
            <p style={{ fontSize: 40, margin: 0 }}>{r.score >= 0.8 ? "🎯" : r.score >= 0.5 ? "💪" : "🌱"}</p>
            <h1>{r.correct}/{r.total} câu đúng</h1>
            <p className="muted small">{r.score >= 0.8 ? "Bạn đang sửa được lỗi của mình. Tuần sau bài luyện sẽ chuyển sang lỗi khác."
              : "Câu còn sai đã vào lại Sổ lỗi và quay lại ngày mai. Đọc mẹo bên dưới rồi làm lại các lỗi đến hạn nhé."}</p>
          </div>
          <h2>Theo loại lỗi</h2>
          {r.byType.map((b) => (
            <div key={b.type} className="card">
              <div className="row between">
                <b className="small">{ERROR_TYPES[b.type].icon} {ERROR_TYPES[b.type].name}</b>
                <span className={`chip ${b.ok === b.n ? "green" : "grey"}`}>{b.ok}/{b.n}</span>
              </div>
              {b.before && <p className="tiny muted" style={{ margin: "4px 0 0" }}>Lần trước: {b.before.ok}/{b.before.n}{b.ok / b.n > b.before.ok / b.before.n ? " · tiến bộ rõ ✨" : ""}</p>}
              {b.ok < b.n && <p className="small" style={{ margin: "6px 0 0" }}>{ERROR_TYPES[b.type].tip}</p>}
            </div>
          ))}
          <Link href="/mistakes" className="btn ghost block" style={{ marginTop: 12 }}>Mở Sổ lỗi</Link>
          <Link href="/today" className="btn block" style={{ marginTop: 8 }}>Về Hôm nay</Link>
        </div>
      )}
    />
  );
}
