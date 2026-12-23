"use client";
import Link from "next/link";
import { useState } from "react";
import type { Exercise } from "@/content/types";
import { correctText, type Answer } from "@/lib/grade";
import ExerciseRunner from "./ExerciseRunner";

type Res = { correct: number; total: number; score: number; results: boolean[]; passed: boolean; promoted: boolean };

export default function StageTestClient({
  stage, stageName, nextName, exercises, passPct, early, isCurrent, submit,
}: { stage: number; stageName: string; nextName: string; exercises: Exercise[]; passPct: number; early: boolean; isCurrent: boolean; submit: (a: Answer[]) => Promise<Res> }) {
  const [started, setStarted] = useState(false);
  if (!started) {
    return (
      <div>
        <h1>Kiểm tra cuối {stageName}</h1>
        <div className="card stack">
          <p className="small" style={{ marginBottom: 0 }}>📝 {exercises.length} câu, gồm ngữ pháp, từ vựng và nghe. Khoảng 15 phút. Mỗi lần thi là một đề khác.</p>
          <p className="small" style={{ marginBottom: 0 }}>✅ Đúng từ {passPct}% là đạt{isCurrent && nextName ? ` và mở ${nextName}` : ""}.</p>
          <p className="small" style={{ marginBottom: 0 }}>🔇 Làm như thi thật: không hiện đáp án cho tới khi nộp.</p>
          {early && <p className="small" style={{ marginBottom: 0, color: "var(--orange-ink)" }}>Bạn chưa học hết bài của chặng này. Vẫn có thể thi vượt nếu thấy tự tin.</p>}
        </div>
        <p className="tiny muted" style={{ marginTop: 10 }}>Bản MVP rút gọn. Bản đầy đủ theo thiết kế dài khoảng 25 phút và có phần Nói, Viết.</p>
        <button className="btn block" style={{ marginTop: 12 }} onClick={() => setStarted(true)}>Bắt đầu</button>
      </div>
    );
  }
  return (
    <ExerciseRunner
      exercises={exercises}
      feedbackMode="exam"
      submit={submit}
      renderDone={(r) => (
        <div>
          <div className={`card center ${r.passed ? "blue" : ""}`}>
            <p style={{ fontSize: 44, margin: 0 }}>{r.passed ? "🏆" : "📚"}</p>
            <h1 style={r.passed ? { color: "#fff" } : undefined}>{Math.round(r.score * 100)}%</h1>
            <p className="muted" style={{ marginBottom: 0 }}>
              {r.promoted ? `Chúc mừng! Bạn đã lên ${nextName}.` : r.passed ? (stage === 7 ? "Bạn đã hoàn thành chặng cuối của lộ trình. Hãy luyện đề thi thử đủ 4 kỹ năng và đăng ký thi thật." : "Đạt yêu cầu.") : `Cần ${passPct}% để đạt. Các câu sai đã vào Sổ lỗi để bạn luyện lại.`}
            </p>
          </div>
          {r.passed && <p className="tiny muted" style={{ marginTop: 10 }}>Bài này đo ngữ pháp, từ vựng và nghe, chưa đo Nói và Viết. Nhớ nộp Bài nộp tuần để luyện hai kỹ năng đó.</p>}
          <div className="card">
            <h3>Chi tiết</h3>
            {exercises.map((ex, i) => (
              <div key={i} className="example small row">
                <span>{r.results[i] ? "✅" : "❌"}</span>
                <span className="grow">{"prompt" in ex ? ex.prompt : ""} <span className="muted">→ {correctText(ex)}</span></span>
              </div>
            ))}
          </div>
          <div className="stack" style={{ marginTop: 16 }}>
            {r.passed ? <Link href="/today" className="btn block">Về Hôm nay</Link> : <Link href="/mistakes" className="btn block">Luyện lỗi sai</Link>}
            {!r.passed && <button className="btn ghost block" onClick={() => window.location.reload()}>Thi lại (đề mới)</button>}
            <Link href="/path" className="btn ghost block">Xem lộ trình</Link>
          </div>
        </div>
      )}
    />
  );
}
