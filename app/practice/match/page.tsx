import Link from "next/link";
import Shell from "@/components/Shell";
import MatchGame from "@/components/MatchGame";
import { requireUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { TOPICS } from "@/content/topics";

export const dynamic = "force-dynamic";
const N = 8;

export default async function MatchPage() {
  const u = await requireUser();
  // Ưu tiên từ người học đã gặp (thẻ ôn), từ ngắn để vừa ô; chưa đủ thì lấy từ chủ đề của chặng.
  const cards = all<{ front: string; back: string }>(
    "SELECT front, back FROM cards WHERE user_id = ? AND length(front) <= 24 AND length(back) <= 40 ORDER BY random() LIMIT ?", u.id, N);
  let pairs = cards.map((c) => ({ en: c.front, vi: c.back }));
  let source = "thẻ ôn của bạn";
  if (pairs.length < N) {
    const st = u.stage ?? 0;
    const pool = TOPICS.filter((t) => t.stage <= Math.max(st, 0)).flatMap((t) => t.words).filter((w) => !pairs.some((p) => p.en === w.en));
    const extra = pool.sort(() => Math.random() - 0.5).slice(0, N - pairs.length).map((w) => ({ en: w.en, vi: w.vi }));
    if (extra.length) source = pairs.length ? "thẻ ôn và chủ đề từ vựng" : "chủ đề từ vựng của chặng";
    pairs = [...pairs, ...extra];
  }
  // Bỏ cặp trùng nghĩa để không có hai đáp án đúng.
  const seen = new Set<string>();
  pairs = pairs.filter((p) => !seen.has(p.vi) && seen.add(p.vi));
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/practice" className="back">✕ Thoát</Link><span className="small muted">Trò chơi</span></div>
      <h1>⚡ Ghép cặp nhanh</h1>
      <MatchGame key={pairs.map((p) => p.en).join("|")} pairs={pairs} source={source} seed={pairs.map((p) => p.en).join("|")} />
    </Shell>
  );
}
