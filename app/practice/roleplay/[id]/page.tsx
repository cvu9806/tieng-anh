import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import RoleplayClient from "@/components/RoleplayClient";
import { requireUser } from "@/lib/auth";
import { roleplayById } from "@/content/roleplays";

export default async function RoleplayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser();
  const rp = roleplayById(id);
  if (!rp) notFound();
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/practice/roleplay" className="back">✕ Thoát</Link><span className="small muted">Hợp từ chặng {rp.stage}</span></div>
      <h1>{rp.icon} {rp.titleVi}</h1>
      <RoleplayClient rp={rp} />
    </Shell>
  );
}
