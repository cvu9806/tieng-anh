"use client";
import Link from "next/link";
import { useState } from "react";
import type { Lesson } from "@/content/types";
import type { Answer } from "@/lib/grade";
import { correctText } from "@/lib/grade";
import ExerciseRunner from "./ExerciseRunner";
import { speak } from "./ExerciseView";

type Res = { correct: number; total: number; score: number; results: boolean[]; passed: boolean; xp: number };

export default function LessonClient({ lesson, submit }: { lesson: Lesson; submit: (a: Answer[]) => Promise<Res> }) {
  const [phase, setPhase] = useState<"learn" | "practice">("learn");
  const [run, setRun] = useState(0);

  if (phase === "learn") {
    return (
      <div>
        <span className="tag">Bài học · {lesson.minutes} phút</span>
        <h1 style={{ marginTop: 6 }}>{lesson.title}</h1>
        <div className="card" style={{ background: "var(--blue-soft)", borderColor: "transparent" }}>
          <p className="small" style={{ marginBottom: 0 }}>🎯 {lesson.goal}</p>
        </div>
        <div className="card stack">
          {lesson.explain.map((e) => (
            <div key={e.heading} className="explain-block">
              <h3>{e.heading}</h3>
              <p className="small" style={{ marginBottom: 0 }}>{e.body}</p>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Ví dụ</h3>
          {lesson.examples.map((x) => (
            <div key={x.en} className="example row">
              <div className="grow">
                <p style={{ marginBottom: 2, fontWeight: 600 }}>{x.en}</p>
                <p className="small muted" style={{ marginBottom: 0 }}>{x.vi}</p>
              </div>
              <button className="speak-btn" style={{ padding: "8px 12px" }} aria-label="Nghe câu" onClick={() => speak(x.en)}>▶</button>
            </div>
          ))}
        </div>
        <div className="card">
          <h3>Từ mới (sẽ vào thẻ ôn tập)</h3>
          {lesson.vocab.map((v) => (
            <div key={v.en} className="example row">
              <div className="grow">
                <b>{v.en}</b> <span className="muted">· {v.vi}</span>
                {v.ex && <p className="tiny muted" style={{ marginBottom: 0 }}>{v.ex}</p>}
              </div>
              <button className="speak-btn" style={{ padding: "8px 12px" }} aria-label={`Nghe ${v.en}`} onClick={() => speak(v.en)}>▶</button>
            </div>
          ))}
        </div>
        <button className="btn block" style={{ marginTop: 16 }} onClick={() => setPhase("practice")}>
          Làm bài tập ({lesson.exercises.length} câu)
        </button>
      </div>
    );
  }

  return (
    <ExerciseRunner
      key={run}
      exercises={lesson.exercises}
      submit={submit}
      renderDone={(r) => (
        <div>
          <div className={`card ${r.passed ? "blue" : ""} center`}>
            <p style={{ fontSize: 44, margin: 0 }}>{r.passed ? "🎉" : "💪"}</p>
            <h1 style={r.passed ? { color: "#fff" } : undefined}>{r.correct}/{r.total} câu đúng</h1>
            <p className={r.passed ? "muted" : "muted"} style={{ marginBottom: 0 }}>
              {r.passed ? `Xong bài! +${r.xp} điểm. Từ mới đã vào thẻ ôn tập.` : `Cần đúng từ 60% để qua bài. +${r.xp} điểm cho sự cố gắng.`}
            </p>
          </div>
          {r.results.some((x) => !x) && (
            <div className="card">
              <h3>Câu sai đã vào Sổ lỗi</h3>
              {lesson.exercises.map((ex, i) => !r.results[i] && (
                <div key={i} className="example small">
                  <p style={{ marginBottom: 2 }}>{"prompt" in ex ? ex.prompt : ""}</p>
                  <p style={{ marginBottom: 0 }}>Đáp án: <b>{correctText(ex)}</b></p>
                </div>
              ))}
            </div>
          )}
          <div className="stack" style={{ marginTop: 16 }}>
            {r.passed ? (
              <Link href="/today" className="btn block">Về Hôm nay</Link>
            ) : (
              <button className="btn block" onClick={() => setRun(run + 1)}>Làm lại bài tập</button>
            )}
            <Link href="/path" className="btn ghost block">Xem lộ trình</Link>
          </div>
        </div>
      )}
    />
  );
}
