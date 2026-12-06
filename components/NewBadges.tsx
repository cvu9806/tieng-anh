"use client";
import { useEffect } from "react";
import Link from "next/link";
import { seenAchievements } from "@/app/actions";

export default function NewBadges({ badges }: { badges: { icon: string; title: string; desc: string }[] }) {
  useEffect(() => { void seenAchievements(); }, []);
  return (
    <div className="card" style={{ borderColor: "var(--orange)", borderWidth: 2 }}>
      <p className="tag" style={{ color: "var(--orange-ink)" }}>Huy hiệu mới</p>
      {badges.map((b) => (
        <div key={b.title} className="row" style={{ marginTop: 6 }}>
          <span style={{ fontSize: 30 }}>{b.icon}</span>
          <span><b>{b.title}</b><br /><span className="small muted">{b.desc}</span></span>
        </div>
      ))}
      <Link href="/progress" className="small" style={{ display: "inline-block", marginTop: 8 }}>Xem tất cả huy hiệu →</Link>
    </div>
  );
}
