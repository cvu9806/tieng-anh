import Link from "next/link";
import Shell from "@/components/Shell";
import MistakeRetry from "@/components/MistakeRetry";
import { requireUser } from "@/lib/auth";
import { exercisesOf, openMistakes, sourceTitle } from "@/lib/learning";
import { one } from "@/lib/db";
import { dayOf } from "@/lib/dates";
import { MISTAKE_NEEDED } from "@/lib/mistakeSrs";

export const dynamic = "force-dynamic";

export default async function Mistakes() {
  const u = await requireUser();
  const list = openMistakes(u.id, 30);
  const today = dayOf();
  const due = list.filter((m) => m.due <= today);
  const later = list.filter((m) => m.due > today);
  const fixed = one<{ n: number }>("SELECT COUNT(*) AS n FROM mistakes WHERE user_id = ? AND resolved = 1", u.id)?.n ?? 0;
  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link><span className="chip green">Đã sửa {fixed}</span></div>
      <h1>Sổ lỗi</h1>
      <p className="muted small">Mọi câu bạn làm sai đều nằm ở đây và quay lại theo lịch: ngày mai, rồi 3 ngày sau. Làm đúng {MISTAKE_NEEDED} lần cách quãng là lỗi được gạch khỏi sổ.</p>
      {list.length === 0 ? (
        <div className="card center"><p style={{ fontSize: 40, margin: 0 }}>🧹</p><p>Sổ lỗi trống. Tuyệt vời!</p></div>
      ) : (
        <>
          <h2 style={{ marginTop: 16 }}>Đến hạn hôm nay ({due.length})</h2>
          {due.length === 0 && <p className="small muted">Không có lỗi nào đến hạn. Bạn vẫn có thể luyện trước các lỗi bên dưới.</p>}
          {due.map((m) => <Item key={m.id} m={m} />)}
          {later.length > 0 && <h2 style={{ marginTop: 20 }}>Sắp quay lại ({later.length})</h2>}
          {later.map((m) => <Item key={m.id} m={m} />)}
        </>
      )}
    </Shell>
  );
}

function Item({ m }: { m: import("@/lib/learning").Mistake }) {
  const ex = exercisesOf(m.source)[m.ex_index];
  if (!ex) return null;
  const meta = `${sourceTitle(m.source)} · sai ${m.times} lần · đúng ${m.correct_streak}/${MISTAKE_NEEDED} · lần trước bạn chọn “${m.user_answer}”`;
  return <MistakeRetry id={m.id} ex={ex} meta={meta} />;
}
