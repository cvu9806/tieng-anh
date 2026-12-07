import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import TopicClient from "@/components/TopicClient";
import { requireUser } from "@/lib/auth";
import { topicById } from "@/content/topics";
import { stageById } from "@/content/stages";
import { topicProgress } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser();
  const t = topicById(id);
  if (!t) notFound();
  const p = topicProgress(u.id)[t.id];
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/practice/vocab" className="back">← Chủ đề</Link><span className="small muted">{stageById(t.stage).name}</span></div>
      <h1>{t.icon} {t.titleVi}</h1>
      <p className="muted small">{t.title}</p>
      <TopicClient topic={t} added={p?.added ?? 0} />
    </Shell>
  );
}
