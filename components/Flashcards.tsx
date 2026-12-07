"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { gradeCard } from "@/app/actions";
import { speak } from "./ExerciseView";
import { recallMatch } from "@/lib/recall";

type C = { id: string; front: string; back: string; example: string | null; reps: number };

export default function Flashcards({ cards }: { cards: C[] }) {
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const [typed, setTyped] = useState("");
  const [verdict, setVerdict] = useState<null | "right" | "close" | "wrong">(null);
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
    setTyped("");
    setVerdict(null);
    setDone(done + 1);
    setQueue(g === "again" ? [...queue.slice(1), c] : queue.slice(1));
  };
  // Thẻ đã gặp ít nhất một lần: tự nhớ và gõ từ tiếng Anh từ nghĩa tiếng Việt (luyện truy xuất, chiều khó hơn).
  const recall = c.reps >= 1;
  // Mẫu câu dài: không bắt gõ lại cả câu; tự nói to rồi lật thẻ để so (vẫn là nhớ lại, chiều Việt → Anh).
  const longPhrase = c.front.trim().split(/\s+/).length > 3;
  if (recall && longPhrase && !flipped) {
    return (
      <div>
        <p className="small muted">Còn {queue.length} thẻ · tự nói câu tiếng Anh</p>
        <div className="card flash">
          <div className="back">{c.back}</div>
          <p className="small muted" style={{ margin: "10px 0" }}>Nói to câu tiếng Anh bạn sẽ dùng, rồi lật thẻ để so.</p>
          <button className="btn block" onClick={() => { setFlipped(true); speak(c.front); }}>Lật thẻ</button>
        </div>
      </div>
    );
  }
  if (recall && !flipped) {
    const check = (e: React.FormEvent) => {
      e.preventDefault();
      setVerdict(recallMatch(typed, c.front));
      setFlipped(true);
      speak(c.front);
    };
    return (
      <div>
        <p className="small muted">Còn {queue.length} thẻ · tự nhớ rồi gõ</p>
        <form className="card flash" onSubmit={check}>
          <div className="back">{c.back}</div>
          <p className="small muted" style={{ margin: "10px 0" }}>Tiếng Anh là gì? Cố nhớ trước khi xem.</p>
          <input aria-label="Từ tiếng Anh" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="off" />
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn grow" type="submit" disabled={!typed.trim()}>Kiểm tra</button>
            <button className="btn ghost" type="button" onClick={() => { setVerdict("wrong"); setFlipped(true); speak(c.front); }}>Không nhớ</button>
          </div>
        </form>
      </div>
    );
  }
  return (
    <div>
      <p className="small muted">Còn {queue.length} thẻ</p>
      {verdict && (
        <div className={`feedback ${verdict === "wrong" ? "wrong" : "right"}`} role="status" style={{ marginTop: 0, marginBottom: 10 }}>
          <b>{verdict === "right" ? "Đúng rồi! 🎉" : verdict === "close" ? "Gần đúng, chú ý chính tả." : typed ? `Bạn gõ: ${typed}` : "Chưa nhớ ra"}</b>
          <p className="small" style={{ margin: 0 }}>{verdict === "wrong" ? "Gợi ý: bấm Quên để thẻ quay lại ngay trong lượt này." : "Tự chấm bên dưới: nhớ nhanh thì chọn Dễ."}</p>
        </div>
      )}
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
