import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import ReadingClient from "@/components/ReadingClient";
import { requireUser } from "@/lib/auth";
import { listeningById } from "@/content/listening";
import { stageById } from "@/content/stages";
import { submitListening } from "@/app/actions";

export default async function ListeningTest({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser();
  const t = listeningById(id);
  if (!t) notFound();
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/practice/listening/tests" className="back">✕ Thoát</Link><span className="small muted">{stageById(t.stage).name}</span></div>
      <h1>🎧 {t.titleVi}</h1>
      <ReadingClient r={{ title: `${t.section} · ${t.title}`, minutes: t.minutes, sections: t.sections }}
        audio={{ text: t.text, intro: t.intro }} submit={submitListening.bind(null, t.id)}
        backHref="/practice/listening/tests" backLabel="Bài nghe khác" />
    </Shell>
  );
}
