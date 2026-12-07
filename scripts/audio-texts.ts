// In ra JSON mọi đoạn cần audio (để scripts/gen_audio.py tạo file). Chạy:
//   node --experimental-strip-types scripts/audio-texts.ts > /tmp/audio-texts.json
import { LESSONS } from "../content/lessons.ts";
import { STAGE_TESTS } from "../content/stageTests.ts";
import { PLACEMENT } from "../content/placement.ts";
import { MOCK_TESTS } from "../content/mock.ts";
import { SPEAKING, SPEAKING_QUESTIONS } from "../content/practice.ts";
import { TOPICS } from "../content/topics.ts";
import { LISTENING } from "../content/listening.ts";
import { PHRASEBOOKS } from "../content/phrases.ts";
import { ROLEPLAYS } from "../content/roleplays.ts";
import { audioKey, normalizeForAudio } from "../lib/audioKey.ts";
import { splitTurns } from "../lib/client/voice.ts";

const out = new Map<string, { key: string; text: string; kind: string; turns: { speaker: string | null; text: string }[] }>();
const add = (text: string, kind: string) => {
  const t = normalizeForAudio(text);
  // Bỏ đoạn có tiếng Việt hoặc ký hiệu giải thích: để giọng máy đọc như cũ.
  // Chữ riêng của tiếng Việt (ă â đ ê ô ơ ư và dấu thanh ở khối Ạ-ỹ); é, à trong từ tiếng Anh như café vẫn được đọc.
  if (!t || /[đĐăĂâÂêÊôÔơƠưƯ\u1EA0-\u1EF9→]/.test(t)) return;
  const key = audioKey(t);
  if (!out.has(key)) out.set(key, { key, text: t, kind, turns: splitTurns(t) });
};

for (const l of LESSONS) {
  l.examples.forEach((e) => add(e.en, "example"));
  l.vocab.forEach((v) => add(v.en, "vocab"));
  l.exercises.forEach((ex) => { if (ex.kind === "listen") add(ex.audio, "listen"); });
}
Object.values(STAGE_TESTS).flat().forEach((ex) => { if (ex.kind === "listen") add(ex.audio, "listen"); });
PLACEMENT.forEach((ex) => { if (ex.kind === "listen") add(ex.audio, "listen"); });
[...TOPICS, ...PHRASEBOOKS].forEach((t) => t.words.forEach((v) => { add(v.en, "vocab"); if (v.ex) add(v.ex, "example"); }));
LISTENING.forEach((t) => add(t.text, "listen"));
ROLEPLAYS.forEach((r) => { r.steps.forEach((s) => { add(s.say, "example"); s.choices.forEach((c) => add(c.text, "example")); }); add(r.ending, "example"); });
for (const m of MOCK_TESTS) {
  m.listening.forEach((p) => add(p.text, "mock"));
  m.speaking.forEach((q) => add(q.cue ? `${q.q} You should say: ${q.cue.join(", ")}.` : q.q, "question"));
}
Object.values(SPEAKING).flat().forEach((s) => add(s, "speaking"));
SPEAKING_QUESTIONS.forEach((q) => add(q.cue ? `${q.q} You should say: ${q.cue.join(", ")}.` : q.q, "question"));
SPEAKING_QUESTIONS.forEach((q) => { if (q.sample) add(q.sample, "listen"); });

console.log(JSON.stringify([...out.values()]));
