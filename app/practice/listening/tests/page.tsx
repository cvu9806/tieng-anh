import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { LISTENING, listeningQuestions } from "@/content/listening";
import { STAGES } from "@/content/stages";
import { readingBest } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function ListeningTests() {
  const u = await requireUser();
  const best = readingBest(u.id);
  const mine = u.stage ?? 0;
  const stages = [...STAGES].sort((a, b) => (a.id === mine ? -1 : b.id === mine ? 1 : a.id - b.id));
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><Link href="/practice/listening" className="small">Nghe chép</Link></div>
      <h1>Luyện Nghe</h1>
      <p className="muted small">Bài nghe theo chặng, từ hội thoại ngắn đến bài kiểu IELTS Section 1–4. Đọc trước câu hỏi, nghe tối đa 2 lần, nộp xong xem lời thoại và giải thích.</p>
      {stages.map((s) => {
        const ts = LISTENING.filter((t) => t.stage === s.id);
        if (!ts.length) return null;
        return (
          <section key={s.id} style={{ marginTop: 18 }}>
            <h2 style={{ marginBottom: 8 }}>{s.name}{s.id === mine ? <span className="chip" style={{ marginLeft: 8 }}>Chặng của bạn</span> : null}</h2>
            {ts.map((t) => {
              const b = best[t.id];
              return (
                <Link key={t.id} href={`/practice/listening/tests/${t.id}`} className="card row" style={{ color: "inherit", display: "flex" }}>
                  <span style={{ fontSize: 28 }}>🎧</span>
                  <span className="grow"><b>{t.titleVi}</b> <span className="muted small">· {t.section}</span><br />
                    <span className="small muted">{listeningQuestions(t).length} câu · {t.minutes} phút{b ? ` · tốt nhất ${b.best}/${b.total} (${b.tries} lần)` : ""}</span></span>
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
