"use client";
import { useEffect, useMemo, useState } from "react";
import type { Exercise } from "@/content/types";
import type { Answer } from "@/lib/grade";

export function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  const v = window.speechSynthesis.getVoices().find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  window.speechSynthesis.speak(u);
  return true;
}

// Xáo trộn ổn định theo nội dung để server và client hiển thị giống nhau.
function stableShuffle<T>(arr: T[], seed: string): T[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const KIND_LABEL: Record<Exercise["kind"], string> = {
  mcq: "Chọn đáp án đúng",
  listen: "Nghe và chọn",
  fill: "Điền vào chỗ trống",
  order: "Sắp xếp thành câu",
};

/**
 * Hiển thị một câu hỏi. `reveal` = đã kiểm tra (tô màu đúng/sai, khóa thao tác).
 */
export default function ExerciseView({
  ex, value, onChange, reveal, autoFocus = true,
}: { ex: Exercise; value: Answer; onChange: (a: Answer) => void; reveal?: boolean; autoFocus?: boolean }) {
  const [ttsOk, setTtsOk] = useState(true);
  useEffect(() => { setTtsOk(typeof window !== "undefined" && "speechSynthesis" in window); }, []);

  if (ex.kind === "mcq" || ex.kind === "listen") {
    return (
      <div>
        {ex.kind === "listen" && (
          <div className="stack" style={{ marginBottom: 14 }}>
            <div className="row wrap">
              <button type="button" className="speak-btn" onClick={() => speak(ex.audio)}>▶ Nghe</button>
              <button type="button" className="speak-btn" onClick={() => speak(ex.audio, 0.65)}>🐢 Nghe chậm</button>
            </div>
            {!ttsOk && <p className="tiny muted">Trình duyệt không phát được âm thanh. Nội dung: “{ex.audio}”</p>}
          </div>
        )}
        <p className="q-prompt">{ex.prompt}</p>
        <div className="opts" role="radiogroup">
          {ex.options.map((o, i) => {
            let cls = "opt";
            if (reveal) {
              if (i === ex.answer) cls += " right";
              else if (Number(value) === i) cls += " wrong";
            } else if (value !== null && Number(value) === i) cls += " sel";
            return (
              <button key={i} type="button" role="radio" aria-checked={value !== null && Number(value) === i}
                className={cls} disabled={reveal} onClick={() => onChange(i)}>
                {o}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (ex.kind === "fill") {
    return (
      <div>
        <p className="q-prompt">{ex.prompt}</p>
        <input
          aria-label="Câu trả lời" autoFocus={autoFocus} autoCapitalize="off" autoCorrect="off" spellCheck={false}
          value={value === null ? "" : String(value)} disabled={reveal}
          onChange={(e) => onChange(e.target.value)} placeholder="Gõ câu trả lời"
          style={{ fontSize: 18 }}
        />
        {ex.hint && <p className="tiny muted" style={{ marginTop: 6 }}>Gợi ý: {ex.hint}</p>}
      </div>
    );
  }

  return <OrderView ex={ex} value={value} onChange={onChange} reveal={reveal} />;
}

function OrderView({ ex, value, onChange, reveal }: { ex: Extract<Exercise, { kind: "order" }>; value: Answer; onChange: (a: Answer) => void; reveal?: boolean }) {
  const bank = useMemo(() => stableShuffle(ex.words.map((w, i) => ({ w, i })), ex.answer), [ex]);
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => { if (value === null) setPicked([]); }, [value]);
  const update = (p: number[]) => {
    setPicked(p);
    onChange(p.length ? p.map((i) => ex.words[i]).join(" ") : null);
  };
  return (
    <div>
      <p className="q-prompt">{ex.prompt}</p>
      <div className="answer-line" aria-label="Câu bạn đã ghép">
        {picked.map((i, k) => (
          <button key={k} type="button" className="word" disabled={reveal} onClick={() => update(picked.filter((_, x) => x !== k))}>{ex.words[i]}</button>
        ))}
      </div>
      <div className="word-bank">
        {bank.map(({ w, i }) => (
          <button key={i} type="button" className={`word${picked.includes(i) ? " used" : ""}`}
            disabled={reveal || picked.includes(i)} onClick={() => update([...picked, i])}>{w}</button>
        ))}
      </div>
    </div>
  );
}
