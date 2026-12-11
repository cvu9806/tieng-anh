// Phân loại lỗi sai thành "loại lỗi" dễ hiểu (quên s/es, chia sai thì, mạo từ...) để gom Sổ lỗi thành bài luyện riêng.
// Thuần logic, không đụng cơ sở dữ liệu: so câu trả lời sai với đáp án đúng, hoặc so đáp án đúng với các phương án nhiễu.
import type { Exercise, Skill } from "../content/types.ts";
import { normalize } from "./grade.ts";

export type ErrorType =
  | "s_es" | "agreement" | "tense" | "article" | "preposition" | "word_order" | "word_form" | "spelling"
  | "listening" | "vocab" | "grammar";

export const ERROR_TYPES: Record<ErrorType, { name: string; tip: string; icon: string }> = {
  s_es: { icon: "🔤", name: "Quên hoặc thừa s/es",
    tip: "Danh từ số nhiều thêm s/es (two reports). Hiện tại đơn với he/she/it/tên một người thì động từ thêm s/es (She works). Sau does/doesn't, can, will thì không thêm." },
  agreement: { icon: "⚖️", name: "is/are, do/does, has/have",
    tip: "Chủ ngữ số ít đi với is / does / has / was; số nhiều và I/you/we/they đi với are / do / have / were. There is + số ít, There are + số nhiều." },
  tense: { icon: "⏱️", name: "Chia sai thì, dạng động từ",
    tip: "Tìm dấu hiệu thời gian trước khi chia: yesterday/last → quá khứ; now/Look! → đang; already/since/for → have + V3; tomorrow/next → will / be going to." },
  article: { icon: "🅰️", name: "Mạo từ a / an / the",
    tip: "a/an khi nhắc lần đầu, một vật bất kỳ (an email, a meeting). the khi cả hai bên đều biết vật nào (the report I sent). Danh từ số nhiều nói chung thì không cần mạo từ." },
  preposition: { icon: "📍", name: "Giới từ",
    tip: "at + giờ, in + tháng/năm, on + thứ/ngày. for + khoảng thời gian, since + mốc. Học giới từ theo cụm: interested in, responsible for, depend on." },
  word_order: { icon: "🔀", name: "Trật tự từ trong câu",
    tip: "Khung câu: Chủ ngữ + động từ + tân ngữ + nơi chốn + thời gian. Câu hỏi đảo trợ động từ lên trước (Could I...? Have you...?). Trạng từ tần suất đứng trước động từ thường (I usually leave...)." },
  word_form: { icon: "🧩", name: "Dạng từ, so sánh",
    tip: "Tính từ bổ nghĩa danh từ, trạng từ (-ly) bổ nghĩa động từ. So sánh: ngắn thêm -er/-est, dài dùng more/most; bất quy tắc: good → better → the best, bad → worse → the worst." },
  spelling: { icon: "✏️", name: "Chính tả",
    tip: "Gần đúng rồi, chỉ sai vài chữ. Chép lại từ 3 lần và đọc to, chú ý chữ đôi (planning, committee) và đuôi -tion/-ment." },
  listening: { icon: "🎧", name: "Nghe nhầm",
    tip: "Đọc trước câu hỏi, đoán loại thông tin cần nghe (số, tên, giờ). Chú ý âm cuối và từ phủ định (can / can't), người nói hay sửa lại ý ở câu sau." },
  vocab: { icon: "📚", name: "Nghĩa của từ, cụm từ",
    tip: "Học cả cụm chứ không học từ lẻ (make a decision, meet a deadline). Mỗi từ mới đặt một câu về công việc của chính bạn." },
  grammar: { icon: "📐", name: "Cấu trúc câu khác",
    tip: "Xem lại phần giải thích của bài gốc, rồi tự đặt 2 câu mới theo đúng cấu trúc đó." },
};

const ARTICLES = new Set(["a", "an", "the"]);
const PREPS = new Set([
  "in", "on", "at", "for", "since", "to", "from", "with", "by", "about", "of", "into", "onto", "during", "until", "till",
  "before", "after", "between", "among", "under", "over", "through", "across", "within", "without", "towards", "toward", "per", "via", "up", "off", "out",
]);
const AGREE: [string, string][] = [
  ["is", "are"], ["am", "is"], ["am", "are"], ["was", "were"], ["do", "does"], ["has", "have"],
  ["isn't", "aren't"], ["wasn't", "weren't"], ["don't", "doesn't"], ["hasn't", "haven't"], ["this", "these"], ["that", "those"],
];
const TENSE_AUX = new Set([
  "will", "would", "won't", "wouldn't", "shall", "have", "has", "had", "haven't", "hasn't", "hadn't", "been", "being", "be",
  "did", "didn't", "was", "were", "wasn't", "weren't", "am", "is", "are", "going", "used", "i'm", "i've", "i'll", "i'd",
  "we're", "we've", "we'll", "they're", "they've", "they'll", "you're", "you've", "you'll", "he's", "she's", "it's", "he'll", "she'll",
]);
const STRONG_TENSE = new Set(["will", "would", "won't", "wouldn't", "had", "hadn't", "been", "being", "did", "didn't", "going", "i'll", "we'll", "they'll", "you'll", "he'll", "she'll"]);
// Động từ bất quy tắc hay gặp: nguyên mẫu, quá khứ, phân từ II.
const IRREGULAR = (
  "be was were been|become became become|begin began begun|break broke broken|bring brought brought|build built built|buy bought bought|" +
  "catch caught caught|choose chose chosen|come came come|cost cost cost|cut cut cut|do did done|draw drew drawn|drink drank drunk|drive drove driven|" +
  "eat ate eaten|fall fell fallen|feel felt felt|find found found|fly flew flown|forget forgot forgotten|get got gotten|give gave given|go went gone|" +
  "grow grew grown|have had had|hear heard heard|hold held held|keep kept kept|know knew known|lead led led|leave left left|lend lent lent|let let let|" +
  "lose lost lost|make made made|mean meant meant|meet met met|pay paid paid|put put put|read read read|ride rode ridden|ring rang rung|rise rose risen|" +
  "run ran run|say said said|see saw seen|sell sold sold|send sent sent|set set set|show showed shown|sing sang sung|sit sat sat|sleep slept slept|" +
  "speak spoke spoken|spend spent spent|stand stood stood|steal stole stolen|swim swam swum|take took taken|teach taught taught|tell told told|" +
  "think thought thought|throw threw thrown|understand understood understood|wake woke woken|wear wore worn|win won won|write wrote written"
).split("|").map((g) => g.split(" "));
const IRR_FAMILY = new Map<string, number>();
IRREGULAR.forEach((forms, i) => forms.forEach((f) => IRR_FAMILY.set(f, i)));
const COMPARE: string[][] = [["good", "better", "best", "well"], ["bad", "worse", "worst", "badly"], ["many", "more", "most"], ["little", "less", "least"], ["far", "further", "furthest", "farther", "farthest"]];
const CMP_FAMILY = new Map<string, number>();
COMPARE.forEach((forms, i) => forms.forEach((f) => CMP_FAMILY.set(f, i)));

const tokens = (s: string) => normalize(s).split(" ").filter(Boolean);
const hasVietnamese = (s: string) => /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(s);

function editDistance(a: string, b: string) {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

const isPluralPair = (a: string, b: string) => {
  const [s, l] = a.length <= b.length ? [a, b] : [b, a];
  return l === s + "s" || l === s + "es" || (s.endsWith("y") && l === s.slice(0, -1) + "ies");
};

/** Hai dạng của cùng một động từ (work/worked/working, write/wrote/written...). */
function sameVerb(a: string, b: string) {
  if (IRR_FAMILY.has(a) && IRR_FAMILY.get(a) === IRR_FAMILY.get(b)) return true;
  const suffixed = (w: string) => w.length > 4 && /(ing|ed)$/.test(w);
  const stem = (w: string) => (suffixed(w) ? w.replace(/(ing|ed)$/, "") : w).replace(/(.)\1$/, "$1").replace(/e$/, "");
  return (suffixed(a) || suffixed(b)) && stem(a).length >= 2 && stem(a) === stem(b);
}

function sameWordFamily(a: string, b: string) {
  const stem = (w: string) => w.replace(/(ily|ly|ier|iest|er|est|ness|ment|tion|sion|ence|ance|ent|ant|ity|ful|less|ive|al)$/, "").replace(/(.)\1$/, "$1").replace(/[ey]$/, "");
  const fam = (w: string) => CMP_FAMILY.get(w) ?? CMP_FAMILY.get(stem(w));
  if (fam(a) !== undefined && fam(a) === fam(b)) return true;
  return stem(a).length >= 3 && stem(a) === stem(b);
}

/** Phần khác nhau giữa hai câu (bỏ các từ chung, tính theo số lần xuất hiện). */
function diff(a: string[], b: string[]) {
  const rest = [...b];
  const onlyA: string[] = [];
  for (const w of a) {
    const i = rest.indexOf(w);
    if (i >= 0) rest.splice(i, 1);
    else onlyA.push(w);
  }
  return { onlyA, onlyB: rest };
}

/** Loại lỗi khi người học viết/chọn `wrong` thay cho `right`. Trả về null nếu không nhận ra được. */
export function classifyPair(right: string, wrong: string): ErrorType | null {
  const r = tokens(right), w = tokens(wrong);
  if (r.length === 0 || w.length === 0) return null;
  if (hasVietnamese(right) || hasVietnamese(wrong)) return "vocab";
  const { onlyA, onlyB } = diff(r, w);
  const changed = [...onlyA, ...onlyB];
  if (changed.length === 0) return r.join(" ") === w.join(" ") ? null : "word_order";
  if (changed.every((t) => ARTICLES.has(t))) return "article";
  if (changed.every((t) => PREPS.has(t))) return "preposition";
  if (onlyA.length === 1 && onlyB.length === 1) {
    const [a, b] = [onlyA[0], onlyB[0]];
    if (AGREE.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return "agreement";
    if (isPluralPair(a, b)) return "s_es";
    if (a.length >= 4 && a.slice(-2) === b.slice(-2) && editDistance(a, b) <= 2 && !IRR_FAMILY.has(a)) return "spelling";
    if (sameVerb(a, b)) return "tense";
    if (sameWordFamily(a, b)) return "word_form";
    if (TENSE_AUX.has(a) && TENSE_AUX.has(b)) return "tense";
    if (a.length >= 4 && editDistance(a, b) <= 2) return "spelling";
    return null;
  }
  if (changed.length === 1 && TENSE_AUX.has(changed[0])) return "tense"; // thiếu/thừa trợ động từ: have worked / worked
  if (changed.includes("more") || changed.includes("most")) return "word_form";
  if (changed.some((t) => STRONG_TENSE.has(t) || (t.length > 4 && /(ing|ed)$/.test(t)) || (IRR_FAMILY.has(t) && IRREGULAR[IRR_FAMILY.get(t)!][0] !== t))) return "tense";
  return null;
}

/** Nhắc dạng gốc trong ngoặc ở đề điền từ, ví dụ "She ___ (send) the invoice." → "send". */
export function hintWord(prompt: string): string | null {
  const m = prompt.match(/\(([a-zA-Z' ]{2,24})\)/);
  return m ? m[1].trim().toLowerCase() : null;
}

function bySkill(skill: Skill | undefined): ErrorType {
  if (skill === "vocab") return "vocab";
  if (skill === "listening") return "listening";
  return "grammar";
}

/** Câu hỏi này luyện những loại lỗi nào (dựa vào đáp án và phương án nhiễu). Dùng để tìm "câu tương tự". */
export function exerciseTypes(ex: Exercise, skill?: Skill): ErrorType[] {
  const out = new Set<ErrorType>();
  if (ex.kind === "order") out.add("word_order");
  else if (ex.kind === "listen") out.add("listening");
  else if (ex.kind === "mcq") {
    const right = ex.options[ex.answer];
    // Phương án nhiễu là từ có thật nên "gần giống chữ" không phải lỗi chính tả.
    ex.options.forEach((o, i) => { if (i !== ex.answer) { const t = classifyPair(right, o); if (t && t !== "spelling") out.add(t); } });
  } else {
    const ans = normalize(ex.answers[0]);
    const hint = hintWord(ex.prompt);
    const t = hint && !hasVietnamese(hint) ? classifyPair(ans, hint) : null;
    if (t && t !== "spelling") out.add(t);
    else if (ARTICLES.has(ans)) out.add("article");
    else if (PREPS.has(ans)) out.add("preposition");
    else if (AGREE.some(([x, y]) => x === ans || y === ans)) out.add("agreement");
  }
  if (out.size === 0) out.add(bySkill(skill));
  return [...out];
}

/** Loại lỗi của một câu đã làm sai, từ câu trả lời người học đã chọn/viết. */
export function mistakeType(ex: Exercise, userAnswer: string | null, skill?: Skill): ErrorType {
  if (ex.kind === "order") return "word_order";
  if (ex.kind === "listen") return "listening";
  const blank = !userAnswer || userAnswer === "(bỏ trống)";
  if (!blank) {
    const rights = ex.kind === "mcq" ? [ex.options[ex.answer]] : ex.answers;
    for (const r of rights) {
      const t = classifyPair(r, userAnswer!);
      // Câu chọn đáp án: người học không gõ chữ nên không có lỗi chính tả.
      if (t && !(t === "spelling" && ex.kind === "mcq")) return t;
    }
  }
  return exerciseTypes(ex, skill)[0];
}

export type TypedMistake = { key: string; type: ErrorType; times: number; open: boolean };

/** Xếp hạng loại lỗi hay gặp: lỗi chưa sửa nặng gấp đôi, sai nhiều lần nặng hơn. */
export function rankTypes(ms: TypedMistake[]): { type: ErrorType; weight: number; open: number; total: number }[] {
  const m = new Map<ErrorType, { weight: number; open: number; total: number }>();
  for (const x of ms) {
    const r = m.get(x.type) ?? { weight: 0, open: 0, total: 0 };
    r.weight += Math.min(x.times, 4) * (x.open ? 2 : 1);
    r.total++;
    if (x.open) r.open++;
    m.set(x.type, r);
  }
  return [...m.entries()].map(([type, r]) => ({ type, ...r })).sort((a, b) => b.weight - a.weight || b.open - a.open);
}

export type DrillCandidate = { key: string; types: ErrorType[]; lessonId: string; ex: Exercise };
export type DrillPick = { key: string; type: ErrorType; own: boolean };

export const DRILL_TYPES = 3;
export const DRILL_PER_TYPE = 4;
export const DRILL_MIN_MISTAKES = 3;

/** Hạt giống ổn định theo chuỗi (để bài luyện tuần giống nhau khi mở lại trong tuần). */
export function seedOf(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function rand(seed: number) {
  let s = seed || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/**
 * Bài luyện lỗi tuần: lấy 3 loại lỗi nặng nhất; mỗi loại 4 câu gồm tối đa 2 câu chính bạn từng sai
 * (lỗi chưa sửa, sai nhiều lần trước) và các câu mới cùng loại từ bài đã học, để kiểm tra bạn đã nắm quy tắc chứ không chỉ nhớ đáp án.
 * Thiếu câu mới thì bù bằng lỗi cũ cùng loại. Cuối cùng xếp xen kẽ các loại.
 */
export function buildDrill(ms: TypedMistake[], candidates: DrillCandidate[], seed: number): DrillPick[] {
  const r = rand(seed);
  const top = rankTypes(ms).slice(0, DRILL_TYPES);
  const used = new Set<string>();
  const groups: DrillPick[][] = [];
  const own = new Set(ms.map((m) => m.key));
  for (const t of top) {
    const mine = ms.filter((m) => m.type === t.type && !used.has(m.key))
      .sort((a, b) => Number(b.open) - Number(a.open) || b.times - a.times || r() - 0.5);
    const fresh = candidates.filter((c) => c.types.includes(t.type) && !own.has(c.key) && !used.has(c.key))
      .map((c) => ({ c, k: r() + (c.types.length === 1 ? 0.3 : 0) }))
      .sort((a, b) => b.k - a.k)
      .map((x) => x.c);
    const g: DrillPick[] = [];
    const take = (key: string, isOwn: boolean) => { if (g.length < DRILL_PER_TYPE && !used.has(key)) { used.add(key); g.push({ key, type: t.type, own: isOwn }); } };
    mine.slice(0, 2).forEach((m) => take(m.key, true));
    // tránh hai câu mới cùng một bài nếu có thể
    const lessonsUsed = new Set<string>();
    for (const c of fresh) if (!lessonsUsed.has(c.lessonId)) { lessonsUsed.add(c.lessonId); take(c.key, false); }
    for (const c of fresh) take(c.key, false);
    mine.slice(2).forEach((m) => take(m.key, true));
    if (g.length) groups.push(g);
  }
  // xen kẽ: lần lượt lấy một câu của mỗi loại
  const out: DrillPick[] = [];
  for (let i = 0; i < DRILL_PER_TYPE; i++) for (const g of groups) if (g[i]) out.push(g[i]);
  return out;
}

/** Tỉ lệ đúng theo loại lỗi trong một lượt luyện. */
export function scoreByType(picks: { type: ErrorType }[], results: boolean[]) {
  const m = new Map<ErrorType, { ok: number; n: number }>();
  picks.forEach((p, i) => {
    const x = m.get(p.type) ?? { ok: 0, n: 0 };
    x.n++;
    if (results[i]) x.ok++;
    m.set(p.type, x);
  });
  return [...m.entries()].map(([type, x]) => ({ type, ok: x.ok, n: x.n }));
}
