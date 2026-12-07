"use client";
import { useEffect, useRef, useState } from "react";
import { blocksMic, micProblemFromError, micProblemNow, type MicProblem } from "@/lib/client/mic";
import { canRecord, startRecording, type Recorder, type Recording } from "@/lib/client/recorder";

type Rec = { start: () => void; stop: () => void; abort?: () => void; lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] & { length: number } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
type W = { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };

const SAVE_KEY = "save-audio";
export const getSaveAudio = () => typeof window === "undefined" || localStorage.getItem(SAVE_KEY) !== "0";
export const setSaveAudio = (on: boolean) => localStorage.setItem(SAVE_KEY, on ? "1" : "0");

/**
 * Ghi lời nói thành chữ bằng nhận dạng giọng nói của trình duyệt, đồng thời ghi âm để nghe lại.
 * Máy không nhận dạng được giọng nói nhưng ghi âm được thì vẫn ghi âm (người học gõ lại câu trả lời).
 */
export function useDictation() {
  const [supported, setSupported] = useState<boolean | null>(null); // nhận dạng giọng nói dùng được
  const [canRec, setCanRec] = useState(false); // ghi âm dùng được
  const [saveAudio, setSave] = useState(true);
  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");
  const [secs, setSecs] = useState<number | null>(null);
  const [problem, setProblem] = useState<MicProblem | null>(null);
  const [audio, setAudio] = useState<Recording | null>(null);
  const r = useRef<Rec | null>(null);
  const rec = useRef<Recorder | null>(null);
  const t0 = useRef(0);
  const finalText = useRef("");

  useEffect(() => {
    const p = micProblemNow();
    setProblem(p);
    setSupported(!blocksMic(p));
    setCanRec(canRecord());
    setSave(getSaveAudio());
  }, []);

  const toggleSave = (on: boolean) => { setSaveAudio(on); setSave(on); };

  const finishRecorder = async () => {
    const x = rec.current;
    rec.current = null;
    if (!x) return;
    const a = await x.stop();
    if (a) setAudio(a);
  };

  const start = async () => {
    setProblem((p) => (p === "unsupported" ? p : null));
    setText(""); setSecs(null);
    if (audio) URL.revokeObjectURL(audio.url);
    setAudio(null);
    setRecording(true);
    r.current = null;
    problemRef.current = null;
    t0.current = Date.now();
    if (saveAudio && canRec) rec.current = await startRecording();
    const w = window as unknown as W;
    const R = supported ? (w.SpeechRecognition || w.webkitSpeechRecognition) : undefined;
    if (!R) {
      // Chỉ ghi âm (không nhận dạng): dừng khi người học bấm Dừng.
      if (!rec.current) { setRecording(false); setProblem((p) => p ?? "unsupported"); }
      return;
    }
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
    x.onerror = (e) => {
      const p = micProblemFromError(e.error);
      // Một số điện thoại không cho nhận dạng giọng nói và ghi âm cùng lúc: giữ bản ghi, người học gõ lại.
      if (p === "no-mic" && rec.current) { problemRef.current = "shared-mic"; setProblem("shared-mic"); return; }
      setProblem(p);
      if (blocksMic(p)) setSupported(false);
    };
    x.onend = () => {
      if (rec.current && !stopping.current && problemRef.current === "shared-mic") return; // vẫn đang ghi âm, chờ bấm Dừng
      setRecording(false);
      setSecs((Date.now() - t0.current) / 1000);
      void finishRecorder();
    };
    r.current = x;
    stopping.current = false;
    try { x.start(); } catch { setProblem("other"); }
  };

  const stopping = useRef(false);
  const problemRef = useRef<MicProblem | null>(null);
  useEffect(() => { problemRef.current = problem; }, [problem]);

  const stop = () => {
    stopping.current = true;
    if (r.current) {
      try { r.current.stop(); } catch { /* đã dừng */ }
    }
    if (!r.current || problemRef.current === "shared-mic" || !supported) {
      setRecording(false);
      setSecs((Date.now() - t0.current) / 1000);
      void finishRecorder();
    }
  };

  const reset = () => {
    setText(""); setSecs(null);
    if (audio) URL.revokeObjectURL(audio.url);
    setAudio(null);
    setProblem((p) => (blocksMic(p) ? p : null));
  };
  return { supported, canRec, saveAudio, toggleSave, recording, text, setText, secs, problem, audio, start, stop, reset };
}
