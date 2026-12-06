export type Skill = "grammar" | "vocab" | "listening" | "reading" | "speaking" | "writing";

export type Exercise =
  | { kind: "mcq"; prompt: string; options: string[]; answer: number; explain: string }
  | { kind: "listen"; audio: string; prompt: string; options: string[]; answer: number; explain: string }
  | { kind: "fill"; prompt: string; answers: string[]; explain: string; hint?: string }
  | { kind: "order"; prompt: string; words: string[]; answer: string; explain: string };

export type VocabItem = { en: string; vi: string; ex?: string };

export type Lesson = {
  id: string;
  stage: number;
  unit: string;
  title: string;
  minutes: number;
  skill: Skill;
  goal: string; // "Học xong bạn sẽ..."
  explain: { heading: string; body: string }[];
  examples: { en: string; vi: string }[];
  vocab: VocabItem[];
  exercises: Exercise[];
};

export type Stage = {
  id: number;
  name: string;
  level: string;
  band: string;
  hours: number;
  focus: string;
  outcome: string;
  context: string;
};

export type TestItem = Exercise & { level: number; skill: Skill };
