import Link from "next/link";
import Shell from "@/components/Shell";
import Flashcards from "@/components/Flashcards";
import MistakeRetry from "@/components/MistakeRetry";
import { requireUser } from "@/lib/auth";
import { countCards, dueCards, exercisesOf, openMistakes } from "@/lib/learning";
import { dayOf } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function Review({ searchParams }: { searchParams: Promise<{ quick?: string }> }) {
  const u = await requireUser();
  const quick = !!(await searchParams).quick;
  const cards = dueCards(u.id, quick ? 8 : 30);
  const total = countCards(u.id);
  const m = quick ? openMistakes(u.id, 1).find((x) => x.due <= dayOf()) : undefined;
  const ex = m ? exercisesOf(m.source)[m.ex_index] : undefined;
  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link><span className="small muted">{total.n} thẻ · {total.mature ?? 0} đã nhớ lâu</span></div>
      <h1>{quick ? "Ôn nhanh 5 phút" : "Ôn tập"}</h1>
      <p className="muted small">Lật thẻ, tự chấm mình nhớ thế nào. Thẻ khó sẽ quay lại sớm, thẻ dễ giãn ra vài ngày.</p>
      {cards.length === 0 && total.n === 0 ? (
        <div className="card center"><p>Chưa có thẻ nào. Học xong một bài, từ mới sẽ vào đây.</p><Link href="/path" className="btn">Vào lộ trình</Link></div>
      ) : (
        <Flashcards cards={cards.map((c) => ({ id: c.card_id, front: c.front, back: c.back, example: c.example, reps: c.reps }))} />
      )}
      {m && ex && (
        <div style={{ marginTop: 20 }}>
          <h2>Thêm một lỗi cũ</h2>
          <MistakeRetry id={m.id} ex={ex} salt={m.due} />
        </div>
      )}
    </Shell>
  );
}
