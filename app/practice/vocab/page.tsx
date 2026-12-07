import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { TOPICS } from "@/content/topics";
import { STAGES } from "@/content/stages";
import { topicProgress } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function VocabTopics() {
  const u = await requireUser();
  const prog = topicProgress(u.id);
  const mine = u.stage ?? 0;
  const stages = [...STAGES].sort((a, b) => (a.id === mine ? -1 : b.id === mine ? 1 : a.id - b.id));
  return (
    <Shell>
      <div className="topbar"><Link href="/practice" className="back">← Luyện</Link><Link href="/review" className="small">Ôn thẻ</Link></div>
      <h1>Từ vựng theo chủ đề</h1>
      <p className="muted small">Mỗi chủ đề 12 từ hay dùng, có câu ví dụ và audio. Học, kiểm tra nhanh, rồi thêm vào thẻ ôn để máy nhắc đúng lúc sắp quên.</p>
      {stages.map((s) => {
        const ts = TOPICS.filter((t) => t.stage === s.id);
        if (!ts.length) return null;
        return (
          <section key={s.id} style={{ marginTop: 18 }}>
            <h2 style={{ marginBottom: 8 }}>{s.name}{s.id === mine ? <span className="chip" style={{ marginLeft: 8 }}>Chặng của bạn</span> : null}</h2>
            {ts.map((t) => {
              const p = prog[t.id];
              return (
                <Link key={t.id} href={`/practice/vocab/${t.id}`} className="card row" style={{ color: "inherit", display: "flex" }}>
                  <span style={{ fontSize: 28 }}>{t.icon}</span>
                  <span className="grow"><b>{t.titleVi}</b> <span className="muted small">· {t.title}</span><br />
                    <span className="small muted">{p ? `${p.added}/${t.words.length} từ trong thẻ ôn · ${p.mature} đã nhớ lâu` : `${t.words.length} từ · chưa học`}</span></span>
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
