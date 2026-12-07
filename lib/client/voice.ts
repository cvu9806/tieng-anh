// Giọng đọc tiếng Anh của trình duyệt: chọn giọng tốt nhất, nhớ lựa chọn của người học,
// đọc hội thoại bằng 2 giọng, chia câu dài để Chrome không cắt giữa chừng.

import { audioKey, normalizeForAudio } from "../audioKey.ts";

export type Accent = "us" | "uk";
export type VoicePrefs = { accent: Accent; speed: number };
const KEY = "voice-prefs";
export const DEFAULT_PREFS: VoicePrefs = { accent: "us", speed: 1 };

export function getPrefs(): VoicePrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return DEFAULT_PREFS; }
}
export function setPrefs(p: Partial<VoicePrefs>) {
  localStorage.setItem(KEY, JSON.stringify({ ...getPrefs(), ...p }));
}

// Giọng tự nhiên hay có trên Chrome, Edge, Safari. Điểm cao được ưu tiên.
function quality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  let s = 0;
  if (/natural|neural|online|premium|enhanced/.test(n)) s += 4;
  if (/google/.test(n)) s += 3;
  if (/samantha|daniel|karen|serena|aria|jenny|guy|sonia|ryan|libby/.test(n)) s += 2;
  if (v.localService === false) s += 1;
  if (/compact|espeak/.test(n)) s -= 3;
  return s;
}

/** Danh sách giọng tiếng Anh theo giọng Mỹ/Anh, tốt nhất trước. */
export function englishVoices(accent: Accent): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const want = accent === "uk" ? "en-gb" : "en-us";
  const sorted = [...all].sort((a, b) =>
    (Number(b.lang.toLowerCase().replace("_", "-") === want) - Number(a.lang.toLowerCase().replace("_", "-") === want)) || quality(b) - quality(a));
  return sorted;
}

/** Tách "Anna: ... Ben: ..." thành từng lượt nói. Không có nhãn thì cả đoạn là một lượt. */
export function splitTurns(text: string): { speaker: string | null; text: string }[] {
  const re = /(?:^|\s)([A-Z][a-z]{1,15}):\s/g;
  const marks: { name: string; at: number; end: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) marks.push({ name: m[1], at: m.index, end: m.index + m[0].length });
  // Chỉ coi là hội thoại khi có ít nhất 2 người nói và 3 lượt (tránh nhầm "Paragraph: ... Heading: ...").
  const NOT_PEOPLE = new Set(["Paragraph", "Heading", "Answer", "Question", "Note", "Claim", "Example", "Topic", "Task", "Part"]);
  if (marks.length < 3 || new Set(marks.map((m) => m.name)).size < 2 || marks.some((m) => NOT_PEOPLE.has(m.name))) return [{ speaker: null, text: text.trim() }];
  const turns: { speaker: string | null; text: string }[] = [];
  if (marks[0].at > 0 && text.slice(0, marks[0].at).trim()) turns.push({ speaker: null, text: text.slice(0, marks[0].at).trim() });
  marks.forEach((mk, i) => turns.push({ speaker: mk.name, text: text.slice(mk.end, i + 1 < marks.length ? marks[i + 1].at : undefined).trim() }));
  return turns.filter((t) => t.text);
}

/** Chia đoạn dài thành các cụm ≤ 180 ký tự theo câu (Chrome hay dừng giữa chừng với câu quá dài). */
export function chunk(text: string, max = 180): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["')]?\s*|[^.!?]+$/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + s).length > max && cur) { out.push(cur.trim()); cur = ""; }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

let current: HTMLAudioElement | null = null;
const missing = new Set<string>();

/**
 * Đọc văn bản. Có file audio thật tạo sẵn (public/audio, xem scripts/gen_audio.py) thì phát file,
 * không có thì dùng giọng đọc của trình duyệt. rate: tốc độ gốc của bài (0.9 bình thường, 0.65 "nghe chậm"),
 * nhân với tốc độ người học chọn.
 */
export function speakText(text: string, rate = 0.9): boolean {
  if (typeof window === "undefined") return false;
  stopSpeaking();
  const key = audioKey(normalizeForAudio(text));
  if (missing.has(key) || typeof Audio === "undefined") return ttsSpeak(text, rate);
  const a = new Audio(`/audio/${key}.mp3`);
  a.playbackRate = Math.max(0.5, Math.min(2, (rate / 0.9) * getPrefs().speed));
  let fell = false;
  const fallback = () => {
    if (fell || current !== a) return;
    fell = true;
    missing.add(key);
    current = null;
    ttsSpeak(text, rate);
  };
  a.onerror = fallback;
  current = a;
  a.play().catch((e: DOMException) => { if (e?.name !== "AbortError") fallback(); });
  return true;
}

/** Đọc bằng giọng của trình duyệt (dự phòng khi không có file audio). */
export function ttsSpeak(text: string, rate = 0.9): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  if (current) { current.pause(); current = null; }
  const prefs = getPrefs();
  const voices = englishVoices(prefs.accent);
  const turns = splitTurns(text);
  const speakers = [...new Set(turns.map((t) => t.speaker).filter(Boolean))] as string[];
  for (const t of turns) {
    // Người nói thứ 2 dùng giọng khác (nếu máy có), để nghe hội thoại dễ phân biệt.
    const idx = t.speaker ? speakers.indexOf(t.speaker) : 0;
    const voice = voices[idx % Math.max(1, voices.length)] ?? voices[0];
    for (const part of chunk(t.text)) {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice?.lang ?? (prefs.accent === "uk" ? "en-GB" : "en-US");
      if (voice) u.voice = voice;
      u.rate = Math.max(0.5, Math.min(1.5, rate * prefs.speed));
      if (idx % 2 === 1 && voices.length < 2) u.pitch = 0.8; // máy chỉ có 1 giọng: đổi cao độ
      synth.speak(u);
    }
  }
  return true;
}

export function stopSpeaking() {
  if (current) { current.pause(); current = null; }
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

/** Có file audio thật cho đoạn này không (dùng để hiện nhãn "giọng thật"). */
export async function hasRealAudio(text: string): Promise<boolean> {
  const key = audioKey(normalizeForAudio(text));
  if (missing.has(key)) return false;
  try { const r = await fetch(`/audio/${key}.mp3`, { method: "HEAD" }); if (!r.ok) missing.add(key); return r.ok; } catch { return false; }
}
