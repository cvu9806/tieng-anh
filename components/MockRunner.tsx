"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import type { MockTest, MockPart } from "@/content/mock";
import type { Answer } from "@/lib/grade";
import { correctText } from "@/lib/grade";
import type { WritingFeedback } from "@/lib/writingHeuristic";
import type { SpeakingFeedback } from "@/lib/speakingFeedback";
import { finishMock, gradeMockSpeaking, gradeMockWriting, startMock, submitMockSection } from "@/app/mockActions";
import ExerciseView, { speak } from "./ExerciseView";
import { useDictation } from "./useDictation";
import MicHelp from "./MicHelp";
import { blocksMic } from "@/lib/client/mic";
import { uploadRecording } from "@/lib/client/recorder";
import MyVoice from "./MyVoice";
import CopyForClaude from "./CopyForClaude";
import { aiLabel, type AiKind, type AiStatus } from "@/lib/aiConfig";

type Step = "intro" | "listening" | "reading" | "writing" | "speaking" | "done";
type Sec = { correct: number; total: number; band: number; results: boolean[] };
type Final = { listening: number | null; reading: number | null; writing: number | null; speaking: number | null; overall: number | null };

const SKILL_VI = { listening: "Nghe", reading: "Đọc", writing: "Viết", speaking: "Nói" } as const;
const ADVICE = {
  listening: { text: "Nghe lại bài Listening Section 4 và luyện đoán loại từ trước khi nghe.", href: "/path" },
  reading: { text: "Luyện Matching Headings và Yes/No/Not Given trong lộ trình.", href: "/path" },
  writing: { text: "Viết thêm một bài Task 2 mỗi tuần ở mục Luyện Viết.", href: "/practice/writing" },
  speaking: { text: "Luyện Part 2 và Part 3 ở mục Luyện Nói, mỗi ngày 2 câu.", href: "/practice/speaking" },
};

function useElapsed(active: boolean) {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!active) return;
    setS(0);
    const id = setInterval(() => setS((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function MockRunner({ mock, ai }: { mock: MockTest; ai: Record<AiKind, AiStatus> }) {
  const [step, setStep] = useState<Step>("intro");
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [lAns, setLAns] = useState<Answer[]>([]);
  const [rAns, setRAns] = useState<Answer[]>([]);
  const [lRes, setLRes] = useState<Sec | null>(null);
  const [rRes, setRRes] = useState<Sec | null>(null);
  const [wText, setWText] = useState("");
  const [wFb, setWFb] = useState<(WritingFeedback & { band: number }) | null>(null);
  const [sFb, setSFb] = useState<(SpeakingFeedback | null)[]>(() => mock.speaking.map(() => null));
  const [sText, setSText] = useState<{ text: string; secs: number | null }[]>([]);
  const [final, setFinal] = useState<Final | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const clock = useElapsed(step !== "intro" && step !== "done");

  const go = (fn: () => Promise<void>) => start(async () => {
    try { setErr(null); await fn(); } catch (e) { setErr(e instanceof Error ? e.message : "Có lỗi, thử lại nhé."); }
  });
  const top = () => window.scrollTo({ top: 0 });
  const lQs = mock.listening.flatMap((p) => p.questions);
  const rQs = mock.reading.flatMap((p) => p.questions);
  const words = wText.trim() ? wText.trim().split(/\s+/).length : 0;

  if (step === "intro") {
    return (
      <div>
        <div className="card stack">
          <p className="small" style={{ marginBottom: 0 }}>🎧 Nghe: {lQs.length} câu, khoảng 10 phút. Mỗi đoạn nghe tối đa 2 lần.</p>
          <p className="small" style={{ marginBottom: 0 }}>📖 Đọc: {rQs.length} câu, khoảng 20 phút.</p>
          <p className="small" style={{ marginBottom: 0 }}>✍️ Viết: 1 bài Task 2, {mock.writing.minutes} phút, tối thiểu {mock.writing.minWords} từ.</p>
          <p className="small" style={{ marginBottom: 0 }}>🎙️ Nói: Part 1, 2, 3, mỗi phần 1 câu.</p>
          <p className="small" style={{ marginBottom: 0 }}>🔇 Không hiện đáp án cho tới khi xong cả bài.</p>
        </div>
        <p className="tiny muted" style={{ marginTop: 10 }}>
          Đề rút gọn, ngắn hơn đề thật (đề thật 2 giờ 45 phút). Band chỉ là ước tính để biết mình đang ở đâu.
          {" "}Viết: {aiLabel("write", ai.write).toLowerCase().replace(" ai", " AI")}. Nói: {aiLabel("speak", ai.speak).toLowerCase().replace(" ai", " AI")}.
        </p>
        {err && <div className="error">{err}</div>}
        <button className="btn block" style={{ marginTop: 12 }} disabled={pending}
          onClick={() => go(async () => { setAttemptId(await startMock(mock.id)); setLAns(lQs.map(() => null)); setRAns(rQs.map(() => null)); setStep("listening"); top(); })}>
          {pending ? "Đang mở đề..." : "Bắt đầu thi thử"}
        </button>
      </div>
    );
  }

  const header = (label: string, n: number) => (
    <div className="row between" style={{ marginBottom: 12 }}>
      <span className="chip">{n}/4 · {label}</span>
      <span className="small muted">⏱ {clock}</span>
    </div>
  );

  if (step === "listening" || step === "reading") {
    const isL = step === "listening";
    const parts = isL ? mock.listening : mock.reading;
    const ans = isL ? lAns : rAns;
    const setAns = isL ? setLAns : setRAns;
    let offset = 0;
    return (
      <div>
        {header(isL ? "Nghe" : "Đọc", isL ? 1 : 2)}
        {parts.map((p, pi) => {
          const base = offset;
          offset += p.questions.length;
          return <PartView key={`${step}-${pi}`} part={p} listening={isL} base={base} answers={ans}
            onChange={(k, a) => setAns((prev) => prev.map((x, j) => (j === k ? a : x)))} />;
        })}
        {err && <div className="error">{err}</div>}
        <p className="tiny muted">Đã làm {ans.filter((a) => a !== null && String(a).trim() !== "").length}/{ans.length} câu. Câu bỏ trống tính là sai.</p>
        <button className="btn block" disabled={pending}
          onClick={() => go(async () => {
            const r = await submitMockSection(attemptId!, step, ans);
            if (isL) { setLRes(r); setStep("reading"); } else { setRRes(r); setStep("writing"); }
            top();
          })}>
          {pending ? "Đang nộp..." : isL ? "Nộp phần Nghe, sang phần Đọc" : "Nộp phần Đọc, sang phần Viết"}
        </button>
      </div>
    );
  }

  if (step === "writing") {
    return (
      <div>
        {header("Viết", 3)}
        <div className="card">
          <p className="tag">Writing Task 2 · {mock.writing.minutes} phút · tối thiểu {mock.writing.minWords} từ</p>
          <p style={{ fontWeight: 600, marginBottom: 0 }}>{mock.writing.task}</p>
        </div>
        <div className="card" style={{ padding: 10 }}>
          <textarea aria-label="Bài viết" value={wText} onChange={(e) => setWText(e.target.value)} disabled={!!wFb}
            placeholder="Viết bài bằng tiếng Anh ở đây..." style={{ border: 0, minHeight: 260 }} />
          <div className="row between small muted" style={{ padding: "0 4px" }}>
            <span style={words >= mock.writing.minWords ? { color: "var(--green, #1E7F4F)" } : undefined}>{words}/{mock.writing.minWords} từ</span>
          </div>
        </div>
        {err && <div className="error">{err}</div>}
        {!wFb ? (
          <>
            {words > 0 && words < mock.writing.minWords && <p className="tiny muted">Bài dưới {mock.writing.minWords} từ sẽ bị trừ điểm như thi thật.</p>}
            <button className="btn block" disabled={pending || words < 20}
              onClick={() => go(async () => { setWFb(await gradeMockWriting(attemptId!, wText)); })}>
              {pending ? "Đang chấm..." : "Nộp bài Viết"}
            </button>
          </>
        ) : (
          <>
            <div className="card center"><p className="small muted" style={{ marginBottom: 2 }}>Đã nộp bài Viết</p><p style={{ marginBottom: 0 }}>Kết quả chi tiết hiện ở cuối bài thi.</p></div>
            <button className="btn block" onClick={() => { setStep("speaking"); top(); }}>Sang phần Nói</button>
          </>
        )}
      </div>
    );
  }

  if (step === "speaking") {
    const doneCount = sFb.filter(Boolean).length;
    return (
      <div>
        {header("Nói", 4)}
        {mock.speaking.map((q, i) => (
          <SpeakQ key={i} idx={i} q={q} done={!!sFb[i]} pending={pending}
            onSubmit={(text, secs) => go(async () => {
              const fb = await gradeMockSpeaking(attemptId!, i, text, secs);
              setSText((prev) => { const x = [...prev]; x[i] = { text, secs }; return x; });
              setSFb((prev) => prev.map((x, k) => (k === i ? fb : x)));
            })} />
        ))}
        {err && <div className="error">{err}</div>}
        <button className="btn block" disabled={pending || doneCount < mock.speaking.length}
          onClick={() => go(async () => { setFinal(await finishMock(attemptId!)); setStep("done"); top(); })}>
          {doneCount < mock.speaking.length ? `Trả lời đủ ${mock.speaking.length} câu để nộp (${doneCount}/${mock.speaking.length})` : pending ? "Đang tính band..." : "Nộp bài và xem band"}
        </button>
      </div>
    );
  }

  // done
  const f = final!;
  const skills = ["listening", "reading", "writing", "speaking"] as const;
  const weakest = skills.reduce((w, k) => ((f[k] ?? 9) < (f[w] ?? 9) ? k : w), skills[0]);
  return (
    <div>
      <div className="card blue center">
        <p className="small muted" style={{ marginBottom: 2 }}>Band tổng ước tính</p>
        <h1 style={{ color: "#fff", fontSize: 48, marginBottom: 0 }}>{f.overall?.toFixed(1) ?? "–"}</h1>
        <p className="tiny muted" style={{ marginBottom: 0 }}>Đề rút gọn, chỉ để tham khảo</p>
      </div>
      <div className="card">
        {skills.map((k) => (
          <div key={k} className="row between example">
            <span>{SKILL_VI[k]}{k === "listening" && lRes ? ` · ${lRes.correct}/${lRes.total} câu` : k === "reading" && rRes ? ` · ${rRes.correct}/${rRes.total} câu` : ""}</span>
            <b>{f[k]?.toFixed(1) ?? "–"}</b>
          </div>
        ))}
      </div>
      <div className="card orange">
        <h3>Nên luyện tiếp: {SKILL_VI[weakest]}</h3>
        <p className="small">{ADVICE[weakest].text}</p>
        <Link href={ADVICE[weakest].href} className="btn block">Đi luyện</Link>
      </div>
      {wFb && (
        <div className="card">
          <h3>Nhận xét bài Viết · {wFb.bandLow.toFixed(1)}–{wFb.bandHigh.toFixed(1)}</h3>
          {wFb.notice && <p className="small muted">{wFb.notice}</p>}
          {wFb.criteria.map((c) => <div key={c.name} className="example small row"><span>{c.ok ? "✅" : "⚠️"}</span><span className="grow"><b>{c.name}:</b> {c.note}</span></div>)}
          {wFb.suggestions.length > 0 && <ul className="small" style={{ marginBottom: 0, paddingLeft: 18 }}>{wFb.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>}
          <CopyForClaude compact kind="write" task={mock.writing.task} text={wText} minWords={mock.writing.minWords} />
        </div>
      )}
      <div className="card">
        <h3>Nhận xét phần Nói</h3>
        {mock.speaking.map((q, i) => sFb[i] && (
          <div key={i} className="example small">
            <b>Part {q.part} · {sFb[i]!.bandLow.toFixed(1)}–{sFb[i]!.bandHigh.toFixed(1)}</b>
            {sFb[i]!.notice && <p className="muted" style={{ margin: "4px 0 0" }}>{sFb[i]!.notice}</p>}
            {sFb[i]!.suggestions.length > 0 && <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{sFb[i]!.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>}
            {sText[i] && <CopyForClaude compact kind="speak" part={q.part} task={q.cue ? `${q.q} You should say: ${q.cue.join("; ")}.` : q.q} text={sText[i].text} seconds={sText[i].secs} />}
          </div>
        ))}
      </div>
      <Review title="Đáp án phần Nghe" qs={lQs} res={lRes} />
      <Review title="Đáp án phần Đọc" qs={rQs} res={rRes} />
      <div className="stack" style={{ marginTop: 16 }}>
        <Link href="/mock" className="btn block">Về danh sách đề</Link>
        <Link href="/progress" className="btn ghost block">Xem tiến bộ</Link>
      </div>
    </div>
  );
}

function PartView({ part, listening, base, answers, onChange }: {
  part: MockPart; listening: boolean; base: number; answers: Answer[]; onChange: (k: number, a: Answer) => void;
}) {
  const [plays, setPlays] = useState(0);
  return (
    <div className="card">
      <p className="tag">{part.title}</p>
      <p className="small muted">{part.intro}</p>
      {listening ? (
        <button className="speak-btn" disabled={plays >= 2} onClick={() => { setPlays(plays + 1); speak(part.text, 0.95); }}>
          {plays >= 2 ? "Đã nghe 2 lần" : `▶ Nghe (${plays}/2)`}
        </button>
      ) : (
        <div className="passage small" style={{ whiteSpace: "pre-line", background: "#fff", border: "1px solid var(--line, #E4E2DC)", borderRadius: 12, padding: 12, maxHeight: 360, overflowY: "auto" }}>
          {part.text}
        </div>
      )}
      {part.questions.map((q, j) => (
        <div key={j} className="mock-q" style={{ marginTop: 18 }}>
          <p className="tiny muted" style={{ marginBottom: 4 }}>Câu {base + j + 1}</p>
          <ExerciseView ex={q} value={answers[base + j] ?? null} onChange={(a) => onChange(base + j, a)} autoFocus={false} />
        </div>
      ))}
    </div>
  );
}

function SpeakQ({ idx, q, done, pending, onSubmit }: {
  idx: number; q: MockTest["speaking"][number]; done: boolean; pending: boolean; onSubmit: (text: string, secs: number | null) => void;
}) {
  const d = useDictation();
  const [prep, setPrep] = useState<number | null>(null);
  useEffect(() => {
    if (prep === null || prep <= 0) return;
    const id = setTimeout(() => setPrep(prep - 1), 1000);
    return () => clearTimeout(id);
  }, [prep]);
  const n = d.text.trim() ? d.text.trim().split(/\s+/).length : 0;
  return (
    <div className="card">
      <p className="tag">Part {q.part}{done ? " · ✅ đã nộp" : ""}</p>
      <p style={{ fontWeight: 600 }}>{q.q}</p>
      {q.cue && <ul className="small" style={{ marginTop: 0, paddingLeft: 18 }}>{q.cue.map((c) => <li key={c}>{c}</li>)}</ul>}
      <button className="speak-btn" onClick={() => speak(q.cue ? `${q.q} You should say: ${q.cue.join(", ")}.` : q.q)}>▶ Nghe câu hỏi</button>
      {q.part === 2 && !done && (prep === null
        ? <button className="btn ghost block" style={{ marginTop: 10 }} onClick={() => setPrep(60)}>⏱ 1 phút chuẩn bị</button>
        : <p className="small" style={{ marginTop: 10, fontWeight: 600 }}>{prep > 0 ? `Chuẩn bị: còn ${prep} giây` : "Hết giờ chuẩn bị, bắt đầu nói."}</p>)}
      {!done && (
        <>
          {(d.supported !== false || d.canRec) && (d.recording
            ? <button className="btn orange block" style={{ marginTop: 10 }} onClick={d.stop}>⏹ Dừng (đang ghi)</button>
            : <button className="btn block" style={{ marginTop: 10 }} onClick={d.start}>🎙️ Bấm và trả lời</button>)}
          <MyVoice audio={d.audio} saved="no" note={d.saveAudio ? "Bản ghi được lưu khi bạn nộp câu này." : "Bạn đã tắt lưu ghi âm."} />
          <textarea aria-label={`Câu trả lời Part ${q.part}`} value={d.text} onChange={(e) => d.setText(e.target.value)}
            placeholder={d.supported === false ? "Trình duyệt không nhận giọng nói. Nói to rồi gõ lại câu trả lời." : "Lời bạn nói hiện ở đây, có thể sửa."}
            style={{ marginTop: 10, minHeight: q.part === 2 ? 160 : 90 }} />
          {(idx === 0 || !blocksMic(d.problem)) && <MicHelp problem={d.problem} />}
          <button className="btn ghost block" style={{ marginTop: 8 }} disabled={pending || d.recording || n < 3}
            onClick={() => {
              onSubmit(d.text, d.secs);
              if (d.audio && d.saveAudio) void uploadRecording(d.audio, { kind: "mock", ref: `Thi thử · Part ${q.part}: ${q.q}`, transcript: d.text });
            }}>Nộp câu này</button>
        </>
      )}
    </div>
  );
}

function Review({ title, qs, res }: { title: string; qs: MockTest["listening"][number]["questions"]; res: Sec | null }) {
  if (!res) return null;
  return (
    <details className="card">
      <summary><b>{title}</b> · đúng {res.correct}/{res.total}</summary>
      {qs.map((q, i) => (
        <div key={i} className="example small row">
          <span>{res.results[i] ? "✅" : "❌"}</span>
          <span className="grow">{q.prompt} <span className="muted">→ {correctText(q)}</span><br /><span className="tiny muted">{q.explain}</span></span>
        </div>
      ))}
    </details>
  );
}
