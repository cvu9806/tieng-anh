"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useDictation } from "./useDictation";
import MicHelp from "./MicHelp";
import MyVoice, { SaveToggle } from "./MyVoice";
import { speak } from "./ExerciseView";
import { uploadRecording } from "@/lib/client/recorder";
import { attachWeeklyRecording, submitWeeklyOutput, type WeeklyResult } from "@/app/actions";
import type { SpeakingQuestion, WritingPrompt } from "@/content/practice";
import type { OutputKind } from "@/lib/weekly";
import { aiLabel, type AiStatus } from "@/lib/aiConfig";
import CopyForClaude from "./CopyForClaude";

type Props = {
  write: WritingPrompt; speakQ: SpeakingQuestion; speakMinWords: number; suggested: OutputKind;
  phrases: string[]; watch: { name: string; tip: string } | null; ai: Record<OutputKind, AiStatus>; resubmit: boolean;
};

export default function WeeklyOutput({ write, speakQ, speakMinWords, suggested, phrases, watch, ai, resubmit }: Props) {
  const router = useRouter();
  const [kind, setKind] = useState<OutputKind>(suggested);
  const [text, setText] = useState("");
  const [res, setRes] = useState<WeeklyResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState<"no" | "saving" | "saved" | "failed">("no");
  const d = useDictation();
  const body = kind === "write" ? text : d.text;
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const min = kind === "write" ? write.minWords : speakMinWords;
  const used = phrases.filter((p) => body.toLowerCase().includes(p.toLowerCase().replace(/\s*\(.*?\)\s*/g, " ").split(/\b(?:someone|something)\b/)[0].trim()));
  const question = speakQ.cue ? `${speakQ.q} You should say: ${speakQ.cue.join(", ")}.` : speakQ.q;

  const submit = () => start(async () => {
    try {
      setErr(null);
      const r = await submitWeeklyOutput(kind, kind === "write" ? write.id : speakQ.id, body, kind === "speak" ? d.secs : null);
      setRes(r);
      if (kind === "speak" && d.audio && d.saveAudio) {
        setSaved("saving");
        const id = await uploadRecording(d.audio, { kind: "weekly", ref: `Bài nộp tuần: ${speakQ.q}`, transcript: body, band: Math.floor(((r.bandLow + r.bandHigh) / 2) * 2) / 2 });
        const ok = id ? await attachWeeklyRecording(id) : false;
        setSaved(ok ? "saved" : "failed");
      }
    } catch (e) {
      setErr(e instanceof Error && e.message.includes("tải lại") ? e.message : "Chưa nộp được, thử lại nhé.");
    }
  });

  if (res) {
    return (
      <div>
        <div className="card blue center">
          <p className="small muted" style={{ marginBottom: 2 }}>Bài nộp tuần · {res.kind === "write" ? "Viết" : "Nói"}</p>
          <h1 style={{ color: "#fff", marginBottom: 0 }}>{res.bandLow.toFixed(1)} – {res.bandHigh.toFixed(1)}</h1>
          <p className="tiny muted" style={{ marginBottom: 0 }}>{res.source === "ai" ? "Chấm bằng AI" : "Chấm sơ bộ theo quy tắc, chỉ để tham khảo"} · {res.words} từ</p>
        </div>
        {res.notice && <p className="card small">{res.notice}</p>}
        {res.kind === "speak" && <MyVoice audio={d.audio} saved={saved} note="Bật “Lưu ghi âm” để giữ bản này trong hồ sơ." />}
        {res.phrases.length > 0 && (
          <div className="card">
            <h3>Cụm từ của tuần: dùng được {res.used.length}/{res.phrases.length}</h3>
            <div className="chips">{res.phrases.map((p) => <span key={p} className={`chip ${res.used.includes(p) ? "green" : "grey"}`}>{res.used.includes(p) ? "✓ " : ""}{p}</span>)}</div>
          </div>
        )}
        <div className="card">
          <h3>Nhận xét</h3>
          {res.criteria.map((c) => (
            <div key={c.name} className="example small row"><span>{c.ok ? "✅" : "⚠️"}</span><span className="grow"><b>{c.name}:</b> {c.note}</span></div>
          ))}
        </div>
        {res.suggestions.length > 0 && (
          <div className="card"><h3>Sửa gì cho tuần sau</h3><ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{res.suggestions.map((s) => <li key={s} style={{ marginBottom: 6 }}>{s}</li>)}</ul></div>
        )}
        {res.better && (
          <div className="card"><h3>Bản nói tốt hơn</h3><p className="small" style={{ marginBottom: 8 }}>{res.better}</p><button className="speak-btn" onClick={() => speak(res.better!)}>▶ Nghe</button></div>
        )}
        <CopyForClaude kind={res.kind} task={res.kind === "write" ? write.task : question} text={body} minWords={res.kind === "write" ? write.minWords : undefined}
          part={res.kind === "speak" ? speakQ.part : undefined} seconds={res.kind === "speak" ? d.secs : null} />
        <button className="btn block" style={{ marginTop: 12 }} onClick={() => { router.replace("/week"); router.refresh(); }}>Xem hồ sơ bài nộp</button>
        <Link href="/today" className="btn ghost block" style={{ marginTop: 8 }}>Về Hôm nay</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="chips" style={{ marginBottom: 10 }}>
        {(["write", "speak"] as const).map((k) => (
          <button key={k} aria-pressed={kind === k} className={`chip ${kind === k ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }} onClick={() => setKind(k)}>
            {k === "write" ? "✍️ Viết" : "🎙️ Nói"}{k === suggested ? " · gợi ý tuần này" : ""}
          </button>
        ))}
      </div>
      {kind === "write" ? (
        <div className="card">
          <p className="tag">Đề Viết · tối thiểu {write.minWords} từ</p>
          <p style={{ fontWeight: 600 }}>{write.task}</p>
          <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>{write.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ) : (
        <div className="card">
          <p className="tag">Đề Nói · Speaking Part {speakQ.part} · nên đạt {speakMinWords} từ trở lên</p>
          <p style={{ fontSize: 18, fontWeight: 600 }}>{speakQ.q}</p>
          {speakQ.cue && <ul className="small" style={{ marginTop: 0, paddingLeft: 18 }}>{speakQ.cue.map((c) => <li key={c}>{c}</li>)}</ul>}
          <button className="speak-btn" onClick={() => speak(question)}>▶ Nghe câu hỏi</button>
          <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>Nói liền một mạch như đi thi. Nghĩ 1 phút trước, ghi 3–4 từ khóa, rồi bấm ghi âm.</p>
        </div>
      )}

      <div className="card">
        <h3>Trước khi nộp, tự soát</h3>
        <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
          <li>Đủ độ dài: {words}/{min} từ {words >= min ? "✓" : ""}</li>
          {phrases.length > 0 && <li>Dùng ít nhất 2 cụm từ đã học tuần này ({used.length} đã dùng): <i>{phrases.join(", ")}</i></li>}
          {watch && <li>Lỗi bạn hay mắc nhất là <b>{watch.name}</b>. {watch.tip}</li>}
          <li>Có ý chính, lý do và một ví dụ cụ thể từ công việc của bạn.</li>
        </ul>
      </div>

      {kind === "write" ? (
        <div className="card" style={{ padding: 10 }}>
          <textarea aria-label="Bài viết" value={text} onChange={(e) => setText(e.target.value)} placeholder="Viết bài bằng tiếng Anh ở đây..." style={{ border: 0, minHeight: 220 }} />
          <div className="row between small muted" style={{ padding: "0 4px" }}><span>{words} từ</span><span>{aiLabel("write", ai.write)}</span></div>
        </div>
      ) : (
        <>
          {(d.supported !== false || d.canRec) && (
            d.recording
              ? <button className="btn orange block" style={{ marginTop: 4, minHeight: 64 }} onClick={d.stop}>⏹ Dừng (đang ghi)</button>
              : <button className="btn block" style={{ marginTop: 4, minHeight: 64 }} onClick={() => { setErr(null); setSaved("no"); void d.start(); }}>🎙️ Bấm và nói</button>
          )}
          <SaveToggle on={d.saveAudio} onChange={d.toggleSave} available={d.canRec} />
          <MyVoice audio={d.audio} saved={saved} note="Bản ghi được lưu vào hồ sơ khi bạn nộp bài." />
          <div className="card" style={{ padding: 10 }}>
            <textarea aria-label="Bài nói" style={{ minHeight: 160, border: 0 }} value={d.text} onChange={(e) => d.setText(e.target.value)}
              placeholder={d.supported === false ? "Trình duyệt này không nhận giọng nói. Bạn nói to rồi gõ lại bài nói ở đây." : "Lời bạn nói sẽ hiện ở đây. Có thể sửa nếu máy nghe nhầm."} />
            <div className="row between small muted" style={{ padding: "0 4px" }}><span>{words} từ{d.secs ? ` · ${Math.round(d.secs)} giây` : ""}</span><span>{aiLabel("speak", ai.speak)}</span></div>
          </div>
          <MicHelp problem={d.problem} />
        </>
      )}
      {err && <div className="error" style={{ marginTop: 12 }}>{err}</div>}
      <button className="btn block" style={{ marginTop: 12 }} disabled={words < 10 || pending || d.recording} onClick={submit}>
        {pending ? "Đang chấm..." : resubmit ? "Nộp lại (thay bài đã nộp tuần này)" : "Nộp bài tuần này"}
      </button>
      {words > 0 && words < 10 && <p className="tiny muted center" style={{ marginTop: 6 }}>Cần ít nhất 10 từ để nộp.</p>}
    </div>
  );
}
