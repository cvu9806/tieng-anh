import Link from "next/link";
import Shell from "@/components/Shell";
import ReviewSession from "@/components/ReviewSession";
import { requireUser } from "@/lib/auth";
import { buildSession, countDueLessons, lastWeekly, weeklyDue } from "@/lib/review";
import { LEVEL_LABEL } from "@/lib/retrieval";

export const dynamic = "force-dynamic";

export default async function Mixed({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const u = await requireUser();
  const weekly = (await searchParams).mode === "weekly";
  const due = countDueLessons(u.id);
  const wDue = weeklyDue(u.id);
  const last = lastWeekly(u.id);
  const s = weekly || due > 0 ? buildSession(u.id, weekly ? "weekly" : "daily") : null;

  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link><Link href="/how" className="small">Vì sao học thế này?</Link></div>
      <h1>{weekly ? "Ôn tổng hợp tuần" : "Ôn trộn bài cũ"}</h1>
      <p className="muted small">
        {weekly
          ? "Mỗi tuần một lần: 15 câu trộn từ mọi bài đã học, ưu tiên bài bạn hay quên và bài lâu chưa gặp lại."
          : "Các bài đến hạn ôn hôm nay. Ôn đúng lúc sắp quên giúp nhớ lâu gấp nhiều lần so với học dồn."}
      </p>
      {s && s.exercises.length > 0 ? (
        <>
          <p className="small"><span className="tag">Độ khó: {LEVEL_LABEL[s.level]}</span></p>
          <ReviewSession mode={s.mode} level={s.level} picked={s.picked} exercises={s.exercises} />
        </>
      ) : (
        <div className="card center">
          <p style={{ fontSize: 40, margin: 0 }}>✨</p>
          <h2>{weekly ? "Chưa có bài nào để ôn tổng hợp" : "Hôm nay không có bài cũ đến hạn"}</h2>
          <p className="muted small">{weekly ? "Học xong vài bài rồi quay lại nhé." : "Bài sẽ quay lại đúng lúc bạn sắp quên."}</p>
          <Link href="/today" className="btn">Về Hôm nay</Link>
        </div>
      )}
      {!weekly && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Ôn tổng hợp tuần</h3>
          <p className="small muted">{wDue ? "Đến hạn rồi, khoảng 10 phút." : last ? `Lần gần nhất ${last.day.split("-").reverse().join("/")}: ${Math.round(last.score * 100)}% đúng.` : "Mở khi bạn đã học xong 4 bài."}</p>
          {(wDue || last) && <Link href="/practice/mixed?mode=weekly" className="btn ghost block">{wDue ? "Làm ôn tổng hợp" : "Làm thêm một lần"}</Link>}
        </div>
      )}
    </Shell>
  );
}
