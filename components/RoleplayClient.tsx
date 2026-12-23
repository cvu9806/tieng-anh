"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { Roleplay } from "@/content/roleplays";
import { finishRoleplay } from "@/app/actions";
import { speak } from "./ExerciseView";
import { newSalt, seededShuffle } from "@/lib/options";
import { stopSpeaking } from "@/lib/client/voice";

type Line = { who: "them" | "me"; text: string };
const LABEL = { best: "Rất tự nhiên 👍", ok: "Hiểu được, nhưng chưa khéo", bad: "Chưa ổn" } as const;

export default function RoleplayClient({ rp }: { rp: Roleplay }) {
  const [started, setStarted] = useState(false);
  const [salt, setSalt] = useState(""); // đổi mỗi lượt để làm lại không nhớ theo vị trí
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState<Line[]>([]);
  const [picked, setPicked] = useState<number | null>(null); // lựa chọn đang xem góp ý
  const [first, setFirst] = useState<number[]>([]); // lựa chọn lần đầu mỗi lượt (để chấm)
  const [result, setResult] = useState<{ points: number; total: number } | null>(null);
  const [, start] = useTransition();
  const end = useRef<HTMLDivElement>(null);
  const st = rp.steps[step];
  const order = useMemo(() => (st ? seededShuffle(st.choices.map((_, i) => i), salt + st.say) : []), [st, salt]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [lines, picked, result]);
  useEffect(() => () => stopSpeaking(), []);

  const begin = () => { setSalt(newSalt()); setStarted(true); setLines([{ who: "them", text: rp.steps[0].say }]); speak(rp.steps[0].say); };
  const choose = (i: number) => {
    setPicked(i);
    if (first.length === step) setFirst([...first, i]);
    speak(st.choices[i].text);
  };
  const next = () => {
    const c = st.choices[picked!];
    const nextLines: Line[] = [...lines, { who: "me", text: c.text }];
    setPicked(null);
    if (step + 1 < rp.steps.length) {
      const say = rp.steps[step + 1].say;
      setLines([...nextLines, { who: "them", text: say }]);
      setStep(step + 1);
      speak(say);
    } else {
      setLines([...nextLines, { who: "them", text: rp.ending }]);
      speak(rp.ending);
      setStep(step + 1);
      start(async () => setResult(await finishRoleplay(rp.id, first)));
    }
  };
  const restart = () => { stopSpeaking(); setStep(0); setFirst([]); setPicked(null); setResult(null); setStarted(false); setLines([]); };

  if (!started) return (
    <div>
      <div className="card"><p className="small" style={{ margin: 0 }}>🎬 {rp.setting}</p><p className="small muted" style={{ margin: "8px 0 0" }}>Bạn nói chuyện với <b>{rp.partner}</b>. Nghe câu của họ, chọn câu bạn sẽ nói. Chọn chưa hay thì xem góp ý và chọn lại.</p></div>
      <button className="btn block" onClick={begin}>Bắt đầu hội thoại ({rp.steps.length} lượt)</button>
    </div>
  );

  const done = step >= rp.steps.length;
  return (
    <div>
      <div className="chat">
        {lines.map((l, i) => (
          <div key={i} className={`bubble ${l.who}`} onClick={() => speak(l.text)} role="button" tabIndex={0} title="Nghe lại">
            <span className="who">{l.who === "them" ? rp.partner : "Bạn"} · ▶</span>{l.text}
          </div>
        ))}
      </div>
      {!done && picked === null && (
        <div className="opts">
          <p className="tag" style={{ margin: 0 }}>Bạn sẽ nói gì?</p>
          {order.map((i) => <button key={i} className="opt" onClick={() => choose(i)}>{st.choices[i].text}</button>)}
        </div>
      )}
      {!done && picked !== null && (() => {
        const c = st.choices[picked];
        return (
          <div className={`feedback ${c.level === "bad" ? "wrong" : "right"}`} role="status" style={{ position: "static", margin: "12px 0 0" }}>
            <h3>{LABEL[c.level]}</h3>
            <p className="small" style={{ marginTop: 0 }}><b>“{c.text}”</b><br />{c.feedback}</p>
            {c.level !== "best" && (() => {
              const best = st.choices.find((x) => x.level === "best")!;
              return <p className="small" style={{ marginTop: 0 }}>Câu hay hơn: <b>{best.text}</b> <button className="linklike" style={{ border: 0, background: "none", color: "var(--blue)", padding: 0, cursor: "pointer" }} onClick={() => speak(best.text)}>▶</button></p>;
            })()}
            <div className="row" style={{ gap: 8 }}>
              {c.level !== "best" && <button className="btn ghost grow" onClick={() => setPicked(null)}>Chọn lại</button>}
              <button className="btn grow" onClick={next}>{c.level === "bad" ? "Bỏ qua, nói tiếp" : "Nói tiếp"}</button>
            </div>
          </div>
        );
      })()}
      {done && (
        <div className="card blue center" style={{ marginTop: 12 }}>
          <p className="small" style={{ margin: 0 }}>Kết thúc hội thoại</p>
          <h1 style={{ margin: "4px 0" }}>{result ? `${result.points}/${result.total} điểm` : "Đang lưu..."}</h1>
          <p className="small" style={{ margin: 0 }}>Tính theo lựa chọn đầu tiên ở mỗi lượt. Câu hay nhất được 2 điểm.</p>
        </div>
      )}
      {done && (
        <div className="card">
          <h3>Các câu nên dùng</h3>
          {rp.steps.map((s, i) => { const best = s.choices.find((x) => x.level === "best")!; return (
            <div key={i} className="example row">
              <div className="grow"><p className="tiny muted" style={{ margin: 0 }}>{s.say}</p><b className="small">{best.text}</b></div>
              <button className="speak-btn" style={{ padding: "8px 12px" }} aria-label={`Nghe ${best.text}`} onClick={() => speak(best.text)}>▶</button>
            </div>); })}
          <p className="tiny muted" style={{ marginBottom: 0 }}>Nghe và nói to theo từng câu (shadowing) để dùng được khi gặp thật.</p>
        </div>
      )}
      {done && (
        <div className="row" style={{ gap: 8 }}>
          <button className="btn grow" onClick={restart}>Làm lại</button>
          <Link href="/practice/roleplay" className="btn ghost grow">Tình huống khác</Link>
        </div>
      )}
      <div ref={end} />
    </div>
  );
}
