import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import ReadingClient from "@/components/ReadingClient";
import { requireUser } from "@/lib/auth";
import { readingById } from "@/content/reading";
import { stageById } from "@/content/stages";
import { submitReading } from "@/app/actions";

export default async function ReadingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser();
  const r = readingById(id);
  if (!r) notFound();
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/practice/reading" className="back">✕ Thoát</Link><span className="small muted">{stageById(r.stage).name}</span></div>
      <h1>📖 {r.titleVi}</h1>
      <ReadingClient r={r} submit={submitReading.bind(null, r.id)} />
    </Shell>
  );
}
