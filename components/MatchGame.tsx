"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { finishMatchGame } from "@/app/actions";
import { speak } from "./ExerciseView";
import { seededShuffle } from "@/lib/options";

type Pair = { en: string; vi: string };
const BEST_KEY = "match-best";

export default function MatchGame({ pairs, source, seed }: { pairs: Pair[]; source: string; seed: string }) {
  const router = useRouter();
  const left = useMemo(() => seededShuffle(pairs.map((_, i) => i), seed + "L"), [pairs, seed]);
  const right = useMemo(() => seededShuffle(pairs.map((_, i) => i), seed + "R"), [pairs, seed]);
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [gone, setGone] = useState<Set<number>>(new Set());
  const [bad, setBad] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [t0, setT0] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [, start] = useTransition();
  const done = gone.size === pairs.length;

  useEffect(() => { const v = Number(localStorage.getItem(BEST_KEY)); if (v > 0) setBest(v); }, []);
  useEffect(() => {
    if (t0 === null || done) return;
    const h = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(h);
  }, [t0, done]);

  const secs = t0 === null ? 0 : ((done ? now : now || Date.now()) - t0) / 1000;
  const tryPair = (l: number | null, r: number | null) => {
    if (l === null || r === null) return;
    if (l === r) {
      const g = new Set(gone); g.add(l); setGone(g); setSelL(null); setSelR(null);
      speak(pairs[l].en, 1);
      if (g.size === pairs.length) {
        const end = Date.now(); setNow(end);
        const s = Math.round(((end - (t0 ?? end)) / 1000) * 10) / 10;
        const score = s + mistakes * 3; // mỗi lần sai cộng 3 giây
        if (best === null || score < best) { localStorage.setItem(BEST_KEY, String(score)); setBest(score); setNewBest(true); }
        start(async () => { await finishMatchGame(pairs.length, s, mistakes); });
      }
    } else {
      setMistakes((m) => m + 1); setBad([l, r]);
      setTimeout(() => { setBad(null); setSelL(null); setSelR(null); }, 600);
    }
  };
  const clickL = (i: number) => { if (t0 === null) setT0(Date.now()); setSelL(i); tryPair(i, selR); };
  const clickR = (i: number) => { if (t0 === null) setT0(Date.now()); setSelR(i); tryPair(selL, i); };
  const score = Math.round((secs + mistakes * 3) * 10) / 10;

  return (
    <div>
      <div className="row between small" style={{ marginBottom: 10 }}>
        <span>⏱ {secs.toFixed(1)} giây · sai {mistakes}</span>
        <span className="muted">{best !== null ? `Kỷ lục: ${best} giây` : "Chưa có kỷ lục"}</span>
      </div>
      {!done ? (
        <>
          <div className="match-grid">
            <div style={{ display: "grid", gap: 8 }}>
              {left.map((i) => (
                <button key={"l" + i} className={`match-card ${gone.has(i) ? "gone" : bad?.[0] === i ? "bad" : selL === i ? "sel" : ""}`} onClick={() => clickL(i)} disabled={gone.has(i) || !!bad}>{pairs[i].en}</button>
              ))}
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {right.map((i) => (
                <button key={"r" + i} className={`match-card ${gone.has(i) ? "gone" : bad?.[1] === i ? "bad" : selR === i ? "sel" : ""}`} onClick={() => clickR(i)} disabled={gone.has(i) || !!bad}>{pairs[i].vi}</button>
              ))}
            </div>
          </div>
          <p className="tiny muted" style={{ marginTop: 10 }}>Chạm một từ tiếng Anh rồi chạm nghĩa của nó. Đồng hồ chạy từ lần chạm đầu; mỗi lần ghép sai cộng 3 giây. Từ lấy từ {source}.</p>
        </>
      ) : (
        <div className="card blue center">
          <p className="small" style={{ margin: 0 }}>{newBest ? "🏆 Kỷ lục mới!" : "Hoàn thành"}</p>
          <h1 style={{ margin: "4px 0" }}>{score} giây</h1>
          <p className="small" style={{ margin: 0 }}>{secs.toFixed(1)} giây ghép {pairs.length} cặp, sai {mistakes} lần{mistakes ? ` (+${mistakes * 3} giây)` : ""}</p>
          <div className="row" style={{ gap: 8, marginTop: 12 }}>
            <button className="btn white grow" onClick={() => router.refresh()}>Ván mới</button>
            <Link href="/review" className="btn white grow">Ôn thẻ</Link>
          </div>
        </div>
      )}
    </div>
  );
}
