import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import PlacementTest from "@/components/PlacementTest";
import { PLACEMENT, SELF_REPORT } from "@/content/placement";
import { skipPlacement } from "../actions";

export default async function Placement({ searchParams }: { searchParams: Promise<{ retake?: string }> }) {
  const u = await requireUser({ placed: false });
  const { retake } = await searchParams;
  if (u.stage != null && !retake) redirect("/placement/result");
  return (
    <Shell nav={false}>
      <span className="tag">Bước 2/2 · Bài xếp chặng</span>
      <PlacementTest bank={PLACEMENT} selfReport={SELF_REPORT.map((s) => ({ ...s }))} />
      {u.stage == null && (
        <form action={skipPlacement} className="center" style={{ marginTop: 20 }}>
          <button className="linkbtn small">Bỏ qua, tôi muốn bắt đầu từ Chặng 0</button>
        </form>
      )}
    </Shell>
  );
}
