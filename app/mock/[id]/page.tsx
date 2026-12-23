import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import MockRunner from "@/components/MockRunner";
import { requireUser } from "@/lib/auth";
import { mockById } from "@/content/mock";
import { aiStatus } from "@/lib/aiUsage";

export default async function MockPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser({ onboarded: true });
  const mock = mockById((await params).id);
  if (!mock) notFound();
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/mock" className="back">✕ Thoát</Link><span className="small muted">Thi thử</span></div>
      <h1>{mock.title}</h1>
      <MockRunner mock={mock} ai={{ write: aiStatus(u, "write"), speak: aiStatus(u, "speak") }} />
    </Shell>
  );
}
