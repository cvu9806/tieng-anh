import Link from "next/link";
import Shell from "@/components/Shell";
import ErrorDrill from "@/components/ErrorDrill";
import { requireUser } from "@/lib/auth";
import { drillStatus, typedMistakes, weeklyDrill } from "@/lib/errorLog";
import { DRILL_MIN_MISTAKES } from "@/lib/errorTypes";

export const dynamic = "force-dynamic";

export default async function ErrorWeek({ searchParams }: { searchParams: Promise<{ again?: string }> }) {
  const u = await requireUser();
  const again = (await searchParams).again;
  const st = drillStatus(u.id);
  // Làm thêm lần nữa trong tuần: đổi hạt giống để có câu mới cùng loại lỗi.
  const drill = weeklyDrill(u.id, again ? `:${again}` : "");
  const n = typedMistakes(u.id).length;
  return (
    <Shell>
      <div className="topbar"><Link href="/mistakes" className="back">← Sổ lỗi</Link><Link href="/how" className="small">Vì sao học thế này?</Link></div>
      <h1>Luyện lỗi của tuần</h1>
      <p className="muted small">Mỗi tuần app gom lỗi bạn hay mắc trong 4 tuần gần đây thành một bài luyện riêng: 3 loại lỗi nặng nhất, mỗi loại 4 câu.</p>
      {st.doneThisWeek && st.last && (
        <div className="ok small">Tuần này bạn đã luyện, đúng {Math.round(st.last.score * 100)}%. Có thể làm thêm để chắc tay hơn.</div>
      )}
      {drill ? (
        st.doneThisWeek && !again ? (
          <Link href={`/mistakes/week?again=${Date.now() % 100000}`} className="btn ghost block" style={{ marginTop: 12 }}>Làm thêm một lượt với câu mới</Link>
        ) : (
          <ErrorDrill picks={drill.picks} exercises={drill.exercises} />
        )
      ) : (
        <div className="card center">
          <p style={{ fontSize: 40, margin: 0 }}>🧹</p>
          <h2>Chưa đủ lỗi để gom</h2>
          <p className="muted small">Cần ít nhất {DRILL_MIN_MISTAKES} lỗi trong 4 tuần gần đây (bạn đang có {n}). Cứ học tiếp, lỗi nào sai sẽ được gom vào đây.</p>
          <Link href="/today" className="btn">Về Hôm nay</Link>
        </div>
      )}
    </Shell>
  );
}
