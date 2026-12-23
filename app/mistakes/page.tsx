import Link from "next/link";
import Shell from "@/components/Shell";
import MistakeRetry from "@/components/MistakeRetry";
import { requireUser } from "@/lib/auth";
import { exercisesOf, openMistakes, sourceTitle } from "@/lib/learning";
import { one } from "@/lib/db";
import { dayOf } from "@/lib/dates";
import { MISTAKE_LADDER, MISTAKE_NEEDED } from "@/lib/mistakeSrs";
import { drillStatus, errorSummary, mistakeTypesById } from "@/lib/errorLog";
import { DRILL_MIN_MISTAKES, ERROR_TYPES, type ErrorType } from "@/lib/errorTypes";

export const dynamic = "force-dynamic";

export default async function Mistakes() {
  const u = await requireUser();
  const list = openMistakes(u.id, 30);
  const today = dayOf();
  const due = list.filter((m) => m.due <= today);
  const later = list.filter((m) => m.due > today);
  const fixed = one<{ n: number }>("SELECT COUNT(*) AS n FROM mistakes WHERE user_id = ? AND resolved = 1", u.id)?.n ?? 0;
  const summary = errorSummary(u.id);
  const totalTyped = summary.reduce((a, s) => a + s.total, 0);
  const types = mistakeTypesById(u.id);
  const drill = drillStatus(u.id);
  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link><span className="chip green">Đã sửa {fixed}</span></div>
      <h1>Sổ lỗi</h1>
      <p className="muted small">Mọi câu bạn làm sai đều nằm ở đây và quay lại theo lịch {MISTAKE_LADDER.join(" → ")} ngày: sai thì ngày mai gặp lại, đúng thì giãn ra 3 ngày rồi 7 ngày. Làm đúng {MISTAKE_NEEDED} lần cách quãng là lỗi được gạch khỏi sổ.</p>
      {summary.length > 0 && (
        <div className="card">
          <h3>Lỗi hay gặp của bạn</h3>
          <p className="tiny muted" style={{ marginTop: -4 }}>Gom từ {totalTyped} lỗi trong 4 tuần gần đây.</p>
          {summary.slice(0, 3).map((s) => (
            <div key={s.type} className="example small">
              <div className="row between">
                <b>{ERROR_TYPES[s.type].icon} {ERROR_TYPES[s.type].name}</b>
                <span className="tiny muted">{s.total} lỗi{s.open ? `, ${s.open} chưa sửa` : ""}</span>
              </div>
              <p style={{ margin: "4px 0 0" }}>{ERROR_TYPES[s.type].tip}</p>
            </div>
          ))}
          {totalTyped >= DRILL_MIN_MISTAKES && (
            <Link href="/mistakes/week" className="btn block" style={{ marginTop: 10 }}>
              {drill.doneThisWeek ? "Luyện lỗi của tuần (đã làm, làm thêm)" : "Luyện lỗi của tuần · 12 câu"}
            </Link>
          )}
        </div>
      )}
      {list.length === 0 ? (
        <div className="card center"><p style={{ fontSize: 40, margin: 0 }}>🧹</p><p>Sổ lỗi trống. Tuyệt vời!</p></div>
      ) : (
        <>
          <h2 style={{ marginTop: 16 }}>Đến hạn hôm nay ({due.length})</h2>
          {due.length === 0 && <p className="small muted">Không có lỗi nào đến hạn. Bạn vẫn có thể luyện trước các lỗi bên dưới.</p>}
          {due.map((m) => <Item key={m.id} m={m} type={types.get(m.id)} />)}
          {later.length > 0 && <h2 style={{ marginTop: 20 }}>Sắp quay lại ({later.length})</h2>}
          {later.map((m) => <Item key={m.id} m={m} type={types.get(m.id)} />)}
        </>
      )}
    </Shell>
  );
}

function Item({ m, type }: { m: import("@/lib/learning").Mistake; type?: ErrorType }) {
  const ex = exercisesOf(m.source)[m.ex_index];
  if (!ex) return null;
  const meta = `${type ? `${ERROR_TYPES[type].icon} ${ERROR_TYPES[type].name} · ` : ""}${sourceTitle(m.source)} · sai ${m.times} lần · đúng ${m.correct_streak}/${MISTAKE_NEEDED} · lần trước bạn chọn “${m.user_answer}”`;
  return <MistakeRetry id={m.id} ex={ex} meta={meta} salt={m.due} />;
}
