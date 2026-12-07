import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { READING, questionsOf } from "@/content/reading";
import { STAGES } from "@/content/stages";
import { readingBest } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function ReadingList() {
  const u = await requireUser();
  const best = readingBest(u.id);
  const mine = u.stage ?? 0;
  const stages = [...STAGES].sort((a, b) => (a.id === mine ? -1 : b.id === mine ? 1 : a.id - b.id));
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link></div>
      <h1>Luyện Đọc</h1>
      <p className="muted small">Bài đọc theo chặng, từ thông báo ngắn đến bài kiểu IELTS Academic. Mỗi dạng câu hỏi có mẹo làm bài; nộp xong có giải thích chỉ ra câu chứa đáp án.</p>
      {stages.map((s) => {
        const rs = READING.filter((r) => r.stage === s.id);
        if (!rs.length) return null;
        return (
          <section key={s.id} style={{ marginTop: 18 }}>
            <h2 style={{ marginBottom: 8 }}>{s.name}{s.id === mine ? <span className="chip" style={{ marginLeft: 8 }}>Chặng của bạn</span> : null}</h2>
            {rs.map((r) => {
              const b = best[r.id];
              const n = questionsOf(r).length;
              return (
                <Link key={r.id} href={`/practice/reading/${r.id}`} className="card row" style={{ color: "inherit", display: "flex" }}>
                  <span style={{ fontSize: 28 }}>📖</span>
                  <span className="grow"><b>{r.titleVi}</b> <span className="muted small">· {r.title}</span><br />
                    <span className="small muted">{n} câu · {r.minutes} phút{b ? ` · tốt nhất ${b.best}/${b.total} (${b.tries} lần)` : ""}</span></span>
                  <span className="muted">›</span>
                </Link>
              );
            })}
          </section>
        );
      })}
    </Shell>
  );
}
