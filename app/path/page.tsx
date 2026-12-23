import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { bandGoal, STAGES } from "@/content/stages";
import { lessonsOfStage } from "@/content/lessons";
import { STAGE_TESTS } from "@/content/stageTests";
import { doneLessons, lessonStatuses } from "@/lib/learning";
import { all } from "@/lib/db";
import { unlockAll } from "@/lib/admin";

export const dynamic = "force-dynamic";

const SKILL: Record<string, string> = { grammar: "Ngữ pháp", vocab: "Từ vựng", listening: "Nghe", reading: "Đọc", speaking: "Nói", writing: "Viết" };

export default async function PathPage() {
  const u = await requireUser();
  const cur = u.stage ?? 0;
  const st = lessonStatuses(u);
  const free = unlockAll(u);
  const done = doneLessons(u.id);
  const tests = all<{ stage: number; best: number }>("SELECT stage, MAX(score) AS best FROM stage_tests WHERE user_id = ? GROUP BY stage", u.id);
  const best = new Map(tests.map((t) => [t.stage, t.best]));

  return (
    <Shell>
      <div className="topbar">
        <div>
          <h1 style={{ marginBottom: 0 }}>Lộ trình</h1>
          {free && <p className="small" style={{ margin: "4px 0 0", color: "var(--blue)" }}>🔓 Đang mở khóa toàn bộ: vào được mọi bài và kiểm tra cuối chặng.</p>}
          <p className="muted small" style={{ marginBottom: 0 }}>Từ 0 đến 8.5+ · mục tiêu của bạn: band {u.target_band?.toFixed(1) ?? "?"}</p>
        </div>
      </div>
      {STAGES.map((s) => {
        const ls = lessonsOfStage(s.id);
        const nDone = ls.filter((l) => done.has(l.id)).length;
        const state = s.id < cur ? "done" : s.id === cur ? "current" : "";
        const open = s.id === cur || ((s.id < cur || free) && ls.length > 0);
        return (
          <section key={s.id} className={`stage ${state}`}>
            <span className="node" aria-hidden />
            <div className="card" style={s.id === cur ? { borderColor: "var(--blue)", borderWidth: 2 } : s.id > cur && !free ? { opacity: 0.7 } : undefined}>
              <div className="row between">
                <div>
                  <h3 style={{ marginBottom: 2 }}>{s.name}</h3>
                  <p className="small muted" style={{ marginBottom: 0 }}>{s.level} · {bandGoal(s)} · khoảng {s.hours} giờ</p>
                </div>
                {s.id < cur && <span className="chip green">Đã qua</span>}
                {s.id === cur && <span className="chip">Đang học</span>}
                {s.id > cur && <span className="chip grey">{free ? "🔓 Mở sẵn" : "🔒"}</span>}
              </div>
              {open && (
                <>
                  <p className="small" style={{ margin: "10px 0" }}>{s.focus}</p>
                  {ls.length > 0 ? (
                    <>
                      <div className="progress" style={{ marginBottom: 6 }}><span style={{ width: `${(nDone / ls.length) * 100}%` }} /></div>
                      <p className="tiny muted">{nDone}/{ls.length} bài mẫu</p>
                      {ls.map((l, i) => {
                        const status = st.get(l.id)!;
                        return (
                          <Link key={l.id} href={`/lesson/${l.id}`} className={`lesson-row ${status}`} aria-disabled={status === "locked"}>
                            <span className="lesson-icon">{status === "done" ? "✓" : status === "locked" ? "🔒" : i + 1}</span>
                            <span className="grow">
                              <span style={{ display: "block", fontWeight: 600 }}>{l.title}</span>
                              <span className="tiny muted">{l.unit} · {SKILL[l.skill]} · {l.minutes} phút{done.get(l.id) ? ` · ${Math.round(done.get(l.id)!.best_score * 100)}%` : ""}</span>
                            </span>
                          </Link>
                        );
                      })}
                    </>
                  ) : (
                    <p className="small muted">Nội dung chặng này đang được soạn.</p>
                  )}
                  {STAGE_TESTS[s.id] && (s.id <= cur || free) && (
                    <Link href={`/stage-test/${s.id}`} className={`btn block ${s.id === cur ? "" : "ghost"}`} style={{ marginTop: 12 }}>
                      {s.id < cur ? "Làm lại kiểm tra cuối chặng" : s.id > cur ? "Làm thử kiểm tra cuối chặng" : nDone === ls.length ? "Kiểm tra cuối chặng" : "Thi vượt chặng"}
                      {best.has(s.id) ? ` · cao nhất ${Math.round(best.get(s.id)! * 100)}%` : ""}
                    </Link>
                  )}
                </>
              )}
            </div>
          </section>
        );
      })}
    </Shell>
  );
}
