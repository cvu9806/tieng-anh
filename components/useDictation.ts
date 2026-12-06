"use client";
import { useEffect, useRef, useState } from "react";

type Rec = { start: () => void; stop: () => void; lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] & { length: number } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
type W = { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };

/** Ghi lời nói thành chữ bằng nhận dạng giọng nói của trình duyệt (Chrome, Safari). */
export function useDictation() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const [secs, setSecs] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const r = useRef<Rec | null>(null);
  const t0 = useRef(0);
  const finalText = useRef("");

  useEffect(() => {
    const w = window as unknown as W;
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  const start = () => {
    const w = window as unknown as W;
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return;
    const x = new R();
    x.lang = "en-US"; x.continuous = true; x.interimResults = true;
    finalText.current = "";
    x.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const tr = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText.current += tr + " "; else interim += tr;
      }
      setText((finalText.current + interim).trim());
    };
    x.onerror = (e) => setErr(e.error === "not-allowed" ? "Bạn cần cho phép dùng micro." : "Máy chưa nghe rõ, thử lại nhé.");
    x.onend = () => { setRecording(false); setSecs((Date.now() - t0.current) / 1000); };
    r.current = x; t0.current = Date.now();
    setErr(null); setText(""); setSecs(null); setRecording(true);
    x.start();
  };
  const stop = () => r.current?.stop();
  const reset = () => { setText(""); setSecs(null); setErr(null); };
  return { supported, recording, text, setText, secs, err, start, stop, reset };
}
