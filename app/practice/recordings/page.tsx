import Link from "next/link";
import Shell from "@/components/Shell";
import RecordingItem, { type RecItem } from "@/components/RecordingItem";
import { requireUser } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { KEEP_PER_USER } from "@/lib/audioStore";

export const dynamic = "force-dynamic";

const TABS = [
  { k: "", l: "Tất cả" },
  { k: "read", l: "Đọc theo mẫu" },
  { k: "answer", l: "Trả lời IELTS" },
  { k: "mock", l: "Thi thử" },
  { k: "weekly", l: "Bài nộp tuần" },
];

export default async function Recordings({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const u = await requireUser();
  const kind = (await searchParams).kind ?? "";
  const valid = TABS.some((t) => t.k === kind) ? kind : "";
  const list = valid
    ? all<RecItem>("SELECT id, kind, ref, transcript, band, score, secs, created_at FROM recordings WHERE user_id = ? AND kind = ? ORDER BY id DESC LIMIT 100", u.id, valid)
    : all<RecItem>("SELECT id, kind, ref, transcript, band, score, secs, created_at FROM recordings WHERE user_id = ? ORDER BY id DESC LIMIT 100", u.id);
  const total = one<{ n: number }>("SELECT COUNT(*) AS n FROM recordings WHERE user_id = ?", u.id)?.n ?? 0;
  return (
    <Shell>
      <div className="topbar"><Link href="/practice/speaking" className="back">← Luyện Nói</Link><span className="small muted">{total}/{KEEP_PER_USER} bản ghi</span></div>
      <h1>Bản ghi của tôi</h1>
      <p className="muted small">Nghe lại giọng mình là cách nhanh nhất để nhận ra lỗi phát âm và chỗ ngập ngừng. Mẹo: nghe bản ghi tuần trước rồi so với hôm nay. App giữ {KEEP_PER_USER} bản ghi mới nhất.</p>
      <div className="chips" style={{ marginBottom: 12 }}>
        {TABS.map((t) => (
          <Link key={t.k} href={t.k ? `/practice/recordings?kind=${t.k}` : "/practice/recordings"} className={`chip ${valid === t.k ? "" : "grey"}`}>{t.l}</Link>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="card center">
          <p style={{ fontSize: 40, margin: 0 }}>🎙️</p>
          <p>Chưa có bản ghi nào. Vào Luyện Nói, bấm ghi âm và nói: bản ghi sẽ được lưu ở đây.</p>
          <Link href="/practice/speaking" className="btn block">Đi luyện Nói</Link>
        </div>
      ) : list.map((r) => <RecordingItem key={r.id} r={{ ...r }} />)}
    </Shell>
  );
}
