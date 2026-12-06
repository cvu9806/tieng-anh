import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Shell from "@/components/Shell";
import StageTestClient from "@/components/StageTestClient";
import { requireUser } from "@/lib/auth";
import { PASS_RATE, STAGE_TESTS } from "@/content/stageTests";
import { stageById } from "@/content/stages";
import { submitStageTest } from "@/app/actions";
import { stageComplete } from "@/lib/learning";

export default async function StageTest({ params }: { params: Promise<{ stage: string }> }) {
  const n = Number((await params).stage);
  const u = await requireUser();
  const exs = STAGE_TESTS[n];
  if (!exs) notFound();
  if (n > (u.stage ?? 0)) redirect("/path");
  const s = stageById(n);
  const early = n === u.stage && !stageComplete(u, n);
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/path" className="back">✕ Thoát</Link><span className="small muted">Kiểm tra cuối chặng</span></div>
      <StageTestClient
        stage={n} stageName={s.name} nextName={n < 7 ? stageById(n + 1).name : ""} exercises={exs}
        passPct={Math.round(PASS_RATE * 100)} early={early} isCurrent={n === u.stage}
        submit={submitStageTest.bind(null, n)}
      />
    </Shell>
  );
}
