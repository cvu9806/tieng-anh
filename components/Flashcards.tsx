"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { gradeCard } from "@/app/actions";
import { speak } from "./ExerciseView";

type C = { id: string; front: string; back: string; example: string | null; reps: number };

export default function Flashcards({ cards }: { cards: C[] }) {
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const [, start] = useTransition();

  if (queue.length === 0) {
    return (
      <div className="card center">
        <p style={{ fontSize: 40, margin: 0 }}>✨</p>
        <h2>{done > 0 ? `Xong ${done} lượt ôn!` : "Hôm nay không còn thẻ đến hạn"}</h2>
        <p className="muted small">Mai quay lại nhé, thẻ sẽ đến hạn đúng lúc bạn sắp quên.</p>
        <Link href="/today" className="btn">Về Hôm nay</Link>
      </div>
    );
  }
  const c = queue[0];
  const grade = (g: "again" | "hard" | "good" | "easy") => {
    start(() => gradeCard(c.id, g));
    setFlipped(false);
    setDone(done + 1);
    setQueue(g === "again" ? [...queue.slice(1), c] : queue.slice(1));
  };
  return (
    <div>
      <p className="small muted">Còn {queue.length} thẻ</p>
      <div className="card flash" role="button" tabIndex={0} onClick={() => { setFlipped(true); speak(c.front); }}
        onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") setFlipped(true); }}>
        <div className="front">{c.front}</div>
        {flipped ? (
          <>
            <div className="back">{c.back}</div>
            {c.example && <p className="small muted" style={{ marginTop: 10 }}>{c.example}</p>}
          </>
        ) : <p className="small muted" style={{ marginTop: 16 }}>Chạm để xem nghĩa</p>}
      </div>
      {flipped && (
        <div className="grades">
          <button className="btn" style={{ background: "var(--red)" }} onClick={() => grade("again")}>Quên<small>lại ngay</small></button>
          <button className="btn ghost" onClick={() => grade("hard")}>Khó<small>{c.reps === 0 ? "1 ngày" : "sớm"}</small></button>
          <button className="btn green" onClick={() => grade("good")}>Nhớ<small>{c.reps === 0 ? "1 ngày" : c.reps === 1 ? "4 ngày" : "giãn ra"}</small></button>
          <button className="btn" onClick={() => grade("easy")}>Dễ<small>{c.reps === 0 ? "3 ngày" : "lâu hơn"}</small></button>
        </div>
      )}
    </div>
  );
}
