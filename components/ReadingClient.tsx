"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type { ReadingSection } from "@/content/reading";
import { TYPE_TIPS } from "@/content/readingTips";
import type { Answer } from "@/lib/grade";
import { optionOrder } from "@/lib/options";
import { speak } from "./ExerciseView";
import { splitTurns, stopSpeaking } from "@/lib/client/voice";

type Item = { title: string; minutes: number; paragraphs?: { label?: string; text: string }[]; sections: ReadingSection[] };
type Submit = (answers: Answer[], seconds: number) => Promise<{ results: boolean[]; correct: number; total: number }>;

/** Dùng chung cho luyện Đọc (có đoạn văn) và luyện Nghe (audio, nghe tối đa 2 lần, xem lời thoại sau khi nộp). */
export default function ReadingClient({ r, submit: send, audio, backHref = "/practice/reading", backLabel = "Bài đọc khác" }: {
  r: Item; submit: Submit; audio?: { text: string; intro: string }; backHref?: string; backLabel?: string;
}) {
  const [plays, setPlays] = useState(0);
  const total = r.sections.reduce((n, s) => n + s.questions.length, 0);
  const [answers, setAnswers] = useState<Answer[]>(() => Array(total).fill(null));
  const [results, setResults] = useState<boolean[] | null>(null);
  const [locked, setLocked] = useState<boolean[]>(() => Array(total).fill(false));
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [sec, setSec] = useState(0);
  const t0 = useRef(Date.now());
  useEffect(() => {
    if (results) return;
    const h = setInterval(() => setSec(Math.round((Date.now() - t0.current) / 1000)), 1000);
    return () => clearInterval(h);
  }, [results]);

  const setA = (i: number, a: Answer) => setAnswers((x) => { const y = x.slice(); y[i] = a; return y; });
  const done = answers.filter((a) => a !== null && a !== "").length;
  const submit = () => start(async () => {
    try {
      setErr(null);
      if (audio) stopSpeaking();
      const res = await send(answers, Math.round((Date.now() - t0.current) / 1000));
      setResults(res.results);
      setLocked(res.results.map(Boolean));
      window.scrollTo({ top: document.getElementById("questions")?.offsetTop ?? 0 });
    } catch { setErr("Nộp chưa được, thử lại nhé."); }
  });
  const retryWrong = () => {
    if (!results) return;
    setAnswers((x) => x.map((a, i) => (results[i] ? a : null)));
    setResults(null);
    t0.current = Date.now(); setSec(0);
  };
  const mm = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  const right = results?.filter(Boolean).length ?? 0;

  let qi = 0;
  return (
    <div>
      <div className="row small muted" style={{ justifyContent: "space-between" }}>
        <span>⏱ {mm} / gợi ý {r.minutes} phút</span><span>{total} câu</span>
      </div>
      {audio ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>{r.title}</h2>
          <p className="small muted">{audio.intro}</p>
          <p className="tiny muted">Đọc trước câu hỏi bên dưới rồi mới bấm nghe, như thi thật. Được nghe tối đa 2 lần.</p>
          <button className="speak-btn" disabled={plays >= 2 && !results} onClick={() => { setPlays(plays + 1); speak(audio.text, 0.95); }}>
            {results ? "▶ Nghe lại" : plays >= 2 ? "Đã nghe 2 lần" : `▶ Nghe (${plays}/2)`}
          </button>
          {results && (
            <details style={{ marginTop: 12 }} open>
              <summary className="small"><b>Lời thoại</b></summary>
              {splitTurns(audio.text).map((t, i) => <p key={i} className="small" style={{ margin: "6px 0" }}>{t.speaker && <b>{t.speaker}: </b>}{t.text}</p>)}
            </details>
          )}
        </div>
      ) : (
        <article className="card reading-text">
          <h2 style={{ marginTop: 0 }}>{r.title}</h2>
          {(r.paragraphs ?? []).map((p, i) => (
            <p key={i} style={{ whiteSpace: "pre-line" }}>{p.label && <b style={{ marginRight: 6 }}>{p.label}</b>}{p.text}</p>
          ))}
        </article>
      )}

      <div id="questions">
        {results && (
          <div className={`card ${right / total >= 0.7 ? "blue" : ""} center`}>
            <p className="small" style={{ margin: 0 }}>Kết quả</p>
            <h1 style={{ margin: "4px 0" }}>{right}/{total} câu đúng</h1>
            <p className="small" style={{ margin: 0 }}>{right === total ? "Xuất sắc!" : audio ? "Xem giải thích và lời thoại: tìm chỗ mình nghe sót." : "Xem giải thích từng câu bên dưới: tìm đúng câu trong bài chứa đáp án."}</p>
          </div>
        )}
        {r.sections.map((s, si) => (
          <section key={si} className="card">
            <p className="tag" style={{ margin: 0 }}>{TYPE_TIPS[s.type].name}</p>
            <p className="small" style={{ margin: "4px 0" }}><b>{s.instruction}</b></p>
            <p className="tiny muted" style={{ marginTop: 0 }}>💡 {TYPE_TIPS[s.type].tip}</p>
            {s.type === "headings" && (
              <ul className="small" style={{ paddingLeft: 18 }}>{(s.questions[0] as { options: string[] }).options.map((h) => <li key={h} style={{ listStyle: "none", marginLeft: -18 }}>{h}</li>)}</ul>
            )}
            {s.questions.map((q) => {
              const i = qi++;
              const res = results?.[i];
              const ro = !!results || locked[i];
              return (
                <div key={i} className="example" data-q={i}>
                  <p style={{ marginBottom: 6 }}><b>{i + 1}.</b> {q.prompt}</p>
                  {q.kind === "mcq" ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {optionOrder(q).map((k) => {
                        const o = q.options[k];
                        const short = s.type === "headings" ? o.split(".")[0] : o;
                        const cls = results ? (k === q.answer && (res || answers[i] === k) ? "right" : answers[i] === k && !res ? "wrong" : answers[i] === k ? "sel" : "") : answers[i] === k ? "sel" : "";
                        return (
                          <button key={k} className={`opt ${cls}`} style={{ flex: s.type === "headings" || s.type === "info" || s.type === "matching" ? "1 0 44px" : "1 1 auto", padding: "10px 12px", textAlign: "center", width: "auto" }} disabled={ro}
                            aria-pressed={answers[i] === k} onClick={() => setA(i, k)}>{short}</button>
                        );
                      })}
                    </div>
                  ) : (
                    <input aria-label={`Câu ${i + 1}`} value={(answers[i] as string) ?? ""} disabled={ro} autoComplete="off" autoCapitalize="off"
                      onChange={(e) => setA(i, e.target.value)} style={results ? { borderColor: res ? "var(--green)" : "var(--red)" } : undefined} />
                  )}
                  {results && (
                    <p className={`small ${res ? "" : ""}`} style={{ margin: "6px 0 0", color: res ? "var(--green)" : "var(--red)" }}>
                      {res ? "✓ Đúng" : `✗ Đáp án: ${q.kind === "mcq" ? (s.type === "headings" ? q.options[q.answer].split(".")[0] : q.options[q.answer]) : q.answers[0]}`}
                      <span className="muted" style={{ display: "block", color: "var(--muted)" }}>{q.explain}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </section>
        ))}
      </div>
      {err && <p className="small" style={{ color: "var(--red)" }}>{err}</p>}
      {results ? (
        <div className="row" style={{ gap: 8 }}>
          {right < total && <button className="btn grow" onClick={retryWrong}>Làm lại câu sai</button>}
          <Link href={backHref} className="btn ghost grow">{backLabel}</Link>
        </div>
      ) : (
        <button className="btn block" disabled={pending || done === 0} onClick={submit}>
          {pending ? "Đang chấm..." : `Nộp bài (${done}/${total} câu)`}
        </button>
      )}
    </div>
  );
}
