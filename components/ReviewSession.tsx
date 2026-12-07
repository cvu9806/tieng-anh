"use client";
import Link from "next/link";
import { useState } from "react";
import ExerciseRunner from "./ExerciseRunner";
import { submitReviewSession } from "@/app/actions";
import type { Exercise } from "@/content/types";
import type { Level, Picked } from "@/lib/retrieval";

type Detail = { lessonId: string; title: string; score: number; ok: number; n: number; nextDays: number };
type Result = { correct: number; total: number; score: number; detail: Detail[]; nextLevel: Level };

const LEVEL_NEXT: Record<Level, string> = {
  easier: "Lượt sau sẽ nhẹ hơn một chút để bạn lấy lại nhịp.",
  normal: "Lượt sau giữ độ khó vừa sức.",
  harder: "Bạn đang nhớ rất tốt, lượt sau sẽ có nhiều câu tự điền, tự sắp xếp hơn.",
};

const when = (d: number) => (d <= 0 ? "hôm nay" : d === 1 ? "ngày mai" : `${d} ngày nữa`);

export default function ReviewSession({ mode, level, picked, exercises }: { mode: "daily" | "weekly"; level: Level; picked: Picked[]; exercises: Exercise[] }) {
  const [started, setStarted] = useState(false);
  if (!started) {
    return (
      <div className="card">
        <h3>{exercises.length} câu, trộn từ {new Set(picked.map((p) => p.lessonId)).size} bài đã học</h3>
        <ul className="small" style={{ paddingLeft: 18, margin: "8px 0 14px" }}>
          <li>Tự nhớ lại trước, không xem lại lý thuyết: cố gắng nhớ chính là lúc trí nhớ được củng cố.</li>
          <li>Câu của các bài khác nhau xen kẽ nhau, nên bạn phải tự nhận ra cần dùng quy tắc nào.</li>
          <li>Bài nào làm tốt sẽ giãn lịch ôn ra xa hơn; bài nào sai sẽ quay lại sớm.</li>
        </ul>
        <button className="btn block" onClick={() => setStarted(true)}>Bắt đầu</button>
      </div>
    );
  }
  return (
    <ExerciseRunner<Result>
      exercises={exercises}
      submit={(answers) => submitReviewSession(mode, level, picked, answers)}
      renderDone={(r) => (
        <div>
          <div className="card center">
            <p style={{ fontSize: 40, margin: 0 }}>{r.score >= 0.8 ? "🧠" : r.score >= 0.5 ? "💪" : "🌱"}</p>
            <h1>{r.correct}/{r.total} câu đúng</h1>
            <p className="muted small">{r.score >= 0.8 ? "Nhớ rất chắc. Các bài này sẽ giãn lịch ôn ra xa hơn."
              : r.score >= 0.5 ? "Nhớ khá. Bài nào còn sai sẽ quay lại sớm hơn."
              : "Không sao, quên rồi nhớ lại là cách trí nhớ mạnh lên. Các bài yếu sẽ quay lại ngay ngày mai."}</p>
            <p className="small">{LEVEL_NEXT[r.nextLevel]}</p>
          </div>
          <h2>Từng bài</h2>
          {r.detail.map((d) => (
            <div key={d.lessonId} className="card row between" style={{ display: "flex", gap: 10 }}>
              <div className="grow">
                <b className="small">{d.title}</b>
                <p className="small muted" style={{ margin: 0 }}>{d.ok}/{d.n} đúng · ôn lại {when(d.nextDays)}</p>
              </div>
              {d.score < 0.5 && <Link className="btn ghost" href={`/lesson/${d.lessonId}`}>Xem lại bài</Link>}
            </div>
          ))}
          <Link href="/today" className="btn block" style={{ marginTop: 12 }}>Về Hôm nay</Link>
        </div>
      )}
    />
  );
}
