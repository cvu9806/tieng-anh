"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { VocabTopic } from "@/content/topics";
import { buildTopicQuiz, type TopicQ } from "@/lib/topicQuiz";
import { recallMatch } from "@/lib/recall";
import { addTopicToReview, finishTopicQuiz } from "@/app/actions";
import { speak } from "./ExerciseView";

type Res = { q: TopicQ; ok: boolean; typed?: string };

export default function TopicClient({ topic, added: addedInit, phrase = false }: { topic: VocabTopic; added: number; phrase?: boolean }) {
  const [phase, setPhase] = useState<"learn" | "quiz" | "done">("learn");
  const [quiz, setQuiz] = useState<TopicQ[]>([]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<null | "right" | "close" | "wrong">(null);
  const [res, setRes] = useState<Res[]>([]);
  const [added, setAdded] = useState(addedInit);
  const [pending, start] = useTransition();
  const inReview = added >= topic.words.length;

  const addAll = () => start(async () => { const r = await addTopicToReview(topic.id); setAdded(r.added); });
  const startQuiz = () => { setQuiz(buildTopicQuiz(topic, Math.random, phrase ? "phrase" : "word")); setI(0); setRes([]); setSel(null); setTyped(""); setChecked(null); setPhase("quiz"); window.scrollTo(0, 0); };

  const AddBtn = () => inReview
    ? <p className="small" style={{ margin: 0 }}>✅ {topic.words.length} {phrase ? "mẫu câu" : "từ"} đã ở trong thẻ ôn. <Link href="/review">Ôn thẻ</Link></p>
    : <button className="btn ghost block" disabled={pending} onClick={addAll}>{pending ? "Đang thêm..." : `Thêm ${topic.words.length} ${phrase ? "mẫu câu" : "từ"} vào thẻ ôn`}</button>;

  if (phase === "learn") return (
    <div>
      <div className="card orange"><p className="small" style={{ margin: 0 }}>💡 {topic.tip}</p></div>
      <div className="card">
        <h3>{topic.words.length} {phrase ? "mẫu câu" : "từ và cụm từ"}</h3>
        {topic.words.map((v) => (
          <div key={v.en} className="example row">
            <div className="grow">
              <b>{v.en}</b> <span className="muted">· {v.vi}</span>
              {v.ex && <p className="tiny muted" style={{ marginBottom: 0 }}>{v.ex} <button className="linklike tiny" aria-label={`Nghe câu: ${v.ex}`} onClick={() => speak(v.ex!)} style={{ border: 0, background: "none", color: "var(--blue)", padding: 0, cursor: "pointer" }}>▶ câu</button></p>}
            </div>
            <button className="speak-btn" style={{ padding: "8px 12px" }} aria-label={`Nghe ${v.en}`} onClick={() => speak(v.en)}>▶</button>
          </div>
        ))}
      </div>
      <p className="small muted">{phrase ? "Nghe và nhại theo (shadowing) từng câu, đọc ví dụ để biết lúc dùng, rồi tự kiểm tra." : "Đọc to từng từ và câu ví dụ, rồi tự kiểm tra: cố nhớ lại giúp nhớ lâu hơn đọc đi đọc lại."}</p>
      <button className="btn block" onClick={startQuiz}>Kiểm tra nhanh (8 câu)</button>
      <div style={{ marginTop: 10 }}><AddBtn /></div>
    </div>
  );

  if (phase === "done") {
    const right = res.filter((r) => r.ok).length;
    const score = right / res.length;
    const wrong = res.filter((r) => !r.ok);
    return (
      <div>
        <div className={`card ${score >= 0.8 ? "blue" : ""} center`}>
          <p className="small" style={{ margin: 0 }}>Kết quả</p>
          <h1 style={{ margin: "4px 0" }}>{right}/{res.length} câu đúng</h1>
          <p className="small" style={{ margin: 0 }}>{score >= 0.8 ? "Rất tốt! Thêm vào thẻ ôn để giữ lâu." : "Xem lại các từ bên dưới rồi làm lại nhé."}</p>
        </div>
        {wrong.length > 0 && (
          <div className="card">
            <h3>Cần xem lại</h3>
            {wrong.map((r) => { const w = topic.words[r.q.word]; return (
              <div key={w.en} className="example row">
                <div className="grow"><b>{w.en}</b> <span className="muted">· {w.vi}</span>{r.typed ? <p className="tiny muted" style={{ marginBottom: 0 }}>Bạn gõ: {r.typed}</p> : null}</div>
                <button className="speak-btn" style={{ padding: "8px 12px" }} aria-label={`Nghe ${w.en}`} onClick={() => speak(w.en)}>▶</button>
              </div>); })}
          </div>
        )}
        <AddBtn />
        <div className="row" style={{ gap: 8, marginTop: 10 }}>
          <button className="btn grow" onClick={startQuiz}>Làm lại</button>
          <button className="btn ghost grow" onClick={() => setPhase("learn")}>Xem lại từ</button>
        </div>
      </div>
    );
  }

  const q = quiz[i];
  const last = i === quiz.length - 1;
  const ok = q.kind !== "recall" ? sel === q.answer : checked !== "wrong";
  const check = () => {
    if (q.kind === "recall") setChecked(recallMatch(typed, q.answer));
    else setChecked(sel === q.answer ? "right" : "wrong");
    speak(topic.words[q.word].en);
  };
  const next = () => {
    const r = [...res, { q, ok, typed: q.kind === "recall" ? typed : undefined }];
    setRes(r); setSel(null); setTyped(""); setChecked(null);
    if (last) { setPhase("done"); start(async () => { await finishTopicQuiz(topic.id, r.filter((x) => x.ok).length / r.length); }); }
    else setI(i + 1);
  };
  return (
    <div>
      <div className="row" style={{ gap: 10 }}>
        <div className="progress grow"><span style={{ width: `${((i + (checked ? 1 : 0)) / quiz.length) * 100}%` }} /></div>
        <span className="small muted">{i + 1}/{quiz.length}</span>
      </div>
      <p className="tag" style={{ marginTop: 16 }}>{q.kind === "meaning" ? "Chọn nghĩa đúng" : q.kind === "pick" ? "Bạn sẽ nói câu nào?" : "Tự nhớ lại từ tiếng Anh"}</p>
      <p className="q-prompt" style={{ fontSize: 22, fontWeight: 700 }}>{q.prompt}</p>
      {q.kind !== "recall" ? (
        <div className="opts">
          {q.options.map((o, k) => (
            <button key={k} className={`opt ${checked ? (k === q.answer ? "right" : k === sel ? "wrong" : "") : sel === k ? "sel" : ""}`}
              disabled={!!checked} onClick={() => setSel(k)}>{o}</button>
          ))}
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (!checked && typed.trim()) check(); }}>
          <p className="small muted">Gợi ý: {q.hint}</p>
          <input aria-label="Từ tiếng Anh" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!checked} autoComplete="off" autoCapitalize="off" autoFocus />
        </form>
      )}
      {checked ? (
        <div className={`feedback ${ok ? "right" : "wrong"}`} role="status">
          <h3>{checked === "right" ? "Đúng rồi! 🎉" : checked === "close" ? "Gần đúng, chú ý chính tả." : "Chưa đúng"}</h3>
          <p className="small" style={{ marginTop: 0 }}><b>{topic.words[q.word].en}</b> · {topic.words[q.word].vi}<br /><span className="muted">{topic.words[q.word].ex}</span></p>
          <button className="btn block" onClick={next}>{last ? "Xem kết quả" : "Câu tiếp"}</button>
        </div>
      ) : (
        <div className="row" style={{ gap: 8, marginTop: 16 }}>
          <button className="btn grow" disabled={q.kind !== "recall" ? sel === null : !typed.trim()} onClick={check}>Kiểm tra</button>
          {q.kind === "recall" && <button className="btn ghost" onClick={() => { setChecked("wrong"); speak(topic.words[q.word].en); }}>Không nhớ</button>}
        </div>
      )}
    </div>
  );
}
