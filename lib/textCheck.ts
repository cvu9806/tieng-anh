// Kiểm tra nhanh một bài có phải tiếng Anh thật không, trước khi bộ chấm sơ bộ cho band.
// Không cần từ điển: câu tiếng Anh thật luôn có nhiều từ chức năng (the, is, to, and...), đứng đúng chỗ và ít lặp nguyên câu.

const DET = "a an the my your his her its our their this that these those some any no every each".split(" ");
const PREP = "of to in on at by for from with about into over under after before between during without through against near since until than as up out off down".split(" ");
const PRON = "i you he she it we they me him us them who which what there someone everyone something".split(" ");
const AUX = "am is are was were be been being do does did have has had will would can could should may might must not".split(" ");
const CONJ = "and but or so because if when while although though however also then where how why whether".split(" ");
const OTHER = "more most many much very all other only one first just too often usually always i'm it's don't can't i'd i've that's we're they're didn't doesn't there's i'll isn't".split(" ");
const FUNCTION_WORDS = new Set([DET, PREP, PRON, AUX, CONJ, OTHER].flat());
// Sau mạo từ hoặc sở hữu cách không thể là các từ này ("the and", "a is", "my of").
const ARTICLES = new Set(["a", "an", "the", "my", "your", "our", "their", "its"]);
const NEVER_AFTER_ARTICLE = new Set([...ARTICLES, "of", "to", "at", "for", "from", "with", "into", "am", "is", "are", "was", "were", "be", "been", "do", "does", "did", "has", "had",
  "would", "could", "should", "and", "but", "or", "so", "because", "if", "although", "however", "i", "he", "she", "we", "they", "me", "him", "them"]);

export type TextCheck = {
  /** ok: đọc như tiếng Anh; weak: nhiều chỗ không giống tiếng Anh; nonsense: không chấm được. */
  level: "ok" | "weak" | "nonsense";
  reason: string | null;
  functionRatio: number; badPairs: number; distinct: number;
};

export function checkEnglish(text: string): TextCheck {
  const words = text.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}']+/gu) ?? [];
  const n = words.length;
  const fn = words.filter((w) => FUNCTION_WORDS.has(w)).length;
  const functionRatio = n ? fn / n : 0;
  let articles = 0, bad = 0;
  for (let i = 0; i < n - 1; i++) {
    if (!ARTICLES.has(words[i])) continue;
    articles++;
    if (NEVER_AFTER_ARTICLE.has(words[i + 1])) bad++;
  }
  const badPairs = articles ? bad / articles : 0;
  // Tỉ lệ cụm 3 từ khác nhau: chép đi chép lại một câu thì tỉ lệ này rất thấp.
  const tri = new Set<string>();
  for (let i = 0; i + 2 < n; i++) tri.add(words.slice(i, i + 3).join(" "));
  const distinct = n > 2 ? tri.size / (n - 2) : 1;
  const base = { functionRatio, badPairs, distinct };
  // Bài quá ngắn thì không đủ dữ liệu để kết luận.
  if (n < 12) return { level: "ok", reason: null, ...base };
  // Người mới học hay viết cụt ("Boss say no discount"): vẫn là tiếng Anh, chỉ xếp "weak" chứ không coi là vô nghĩa.
  if (functionRatio < 0.12) return { level: "nonsense", reason: "Phần lớn bài không giống câu tiếng Anh", ...base };
  if (distinct < 0.4) return { level: "nonsense", reason: "Bài lặp lại gần như nguyên văn một đoạn", ...base };
  if (bad >= 5 && badPairs > 0.18) return { level: "nonsense", reason: "Các từ đứng cạnh nhau không thành câu", ...base };
  if (functionRatio < 0.3) return { level: "weak", reason: "Nhiều chỗ chưa thành câu tiếng Anh hoàn chỉnh", ...base };
  if (distinct < 0.7) return { level: "weak", reason: "Nhiều câu bị lặp lại", ...base };
  if (bad >= 2 && badPairs > 0.15) return { level: "weak", reason: "Nhiều chỗ từ đứng sai vị trí, chưa thành câu", ...base };
  return { level: "ok", reason: null, ...base };
}
