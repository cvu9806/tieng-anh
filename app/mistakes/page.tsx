import Link from "next/link";
import Shell from "@/components/Shell";
import MistakeRetry from "@/components/MistakeRetry";
import { requireUser } from "@/lib/auth";
import { exercisesOf, openMistakes, sourceTitle } from "@/lib/learning";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Mistakes() {
  const u = await requireUser();
  const list = openMistakes(u.id, 30);
  const fixed = one<{ n: number }>("SELECT COUNT(*) AS n FROM mistakes WHERE user_id = ? AND resolved = 1", u.id)?.n ?? 0;
  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link><span className="chip green">Đã sửa {fixed}</span></div>
      <h1>Sổ lỗi</h1>
      <p className="muted small">Mọi câu bạn làm sai đều nằm ở đây. Làm đúng một lần là lỗi được gạch khỏi sổ. Lỗi sai nhiều lần xếp lên đầu.</p>
      {list.length === 0 ? (
        <div className="card center"><p style={{ fontSize: 40, margin: 0 }}>🧹</p><p>Sổ lỗi trống. Tuyệt vời!</p></div>
      ) : list.map((m) => {
        const ex = exercisesOf(m.source)[m.ex_index];
        if (!ex) return null;
        return <MistakeRetry key={m.id} id={m.id} ex={ex} meta={`${sourceTitle(m.source)} · sai ${m.times} lần · lần trước bạn chọn “${m.user_answer}”`} />;
      })}
    </Shell>
  );
}
