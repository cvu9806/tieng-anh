import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import TopicClient from "@/components/TopicClient";
import { requireUser } from "@/lib/auth";
import { PHRASEBOOKS } from "@/content/phrases";
import { topicProgress } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function PhrasebookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser();
  const t = PHRASEBOOKS.find((x) => x.id === id);
  if (!t) notFound();
  const p = topicProgress(u.id)[t.id];
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/practice/phrases" className="back">← Mẫu câu</Link><span className="small muted">Hợp từ chặng {t.stage}</span></div>
      <h1>{t.icon} {t.titleVi}</h1>
      <p className="muted small">{t.title}</p>
      <TopicClient topic={t} added={p?.added ?? 0} phrase />
    </Shell>
  );
}
