// Soạn sẵn lời nhờ chấm để người học dán vào Claude của chính họ (claude.ai, dùng được cả tài khoản miễn phí).
export type GradingRequest = {
  kind: "write" | "speak";
  task: string;
  text: string;
  /** Số từ tối thiểu của đề Viết. */
  minWords?: number;
  /** Phần thi Nói. */
  part?: 1 | 2 | 3;
  seconds?: number | null;
};

const WRITE_CRITERIA = [
  "Task Response, với Task 1 là Task Achievement (trả lời đề): có trả lời đủ các ý đề hỏi không, quan điểm có rõ không, lý do và ví dụ có cụ thể không.",
  "Coherence and Cohesion (mạch lạc): chia đoạn, thứ tự ý, từ nối dùng đúng chỗ hay gượng ép.",
  "Lexical Resource (từ vựng): từ có đúng nghĩa, đúng cụm, đa dạng không; lỗi chính tả.",
  "Grammatical Range and Accuracy (ngữ pháp): có cả câu đơn và câu phức không, tỉ lệ câu không lỗi.",
];
const SPEAK_CRITERIA = [
  "Fluency and Coherence (trôi chảy, mạch lạc): trả lời đúng câu hỏi, nói đủ dài, có lý do và ví dụ, ý nối nhau.",
  "Lexical Resource (từ vựng): từ đúng nghĩa, đúng cụm, đa dạng, tự nhiên khi nói.",
  "Grammatical Range and Accuracy (ngữ pháp): có cả câu đơn và câu phức không, tỉ lệ câu không lỗi.",
];

export function buildGradingPrompt(r: GradingRequest): string {
  const write = r.kind === "write";
  const text = r.text.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const facts = write
    ? `${words} từ${r.minWords ? `, đề yêu cầu tối thiểu ${r.minWords} từ` : ""}`
    : `${words} từ${r.seconds ? `, nói trong ${Math.round(r.seconds)} giây` : ""}`;
  const short = write && !!r.minWords && r.minWords < 150;
  return [
    `Bạn là giám khảo IELTS ${write ? "Writing" : "Speaking"} nhiều kinh nghiệm. Tôi là người Việt đi làm, đang tự học tiếng Anh. Hãy chấm ${write ? "bài viết" : `câu trả lời Speaking${r.part ? ` Part ${r.part}` : ""}`} dưới đây và trả lời bằng tiếng Việt.`,
    `ĐỀ BÀI:\n${r.task.trim()}`,
    `BÀI CỦA TÔI (${facts}):\n"""\n${text}\n"""`,
    `TIÊU CHÍ CHẤM:\n${(write ? WRITE_CRITERIA : SPEAK_CRITERIA).map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
    [
      "CÁCH CHẤM:",
      "- Chấm đúng thực lực như thi thật, không nương tay. Bài lạc đề, chép lại đề hoặc không thành câu thì cho band thấp và nói rõ lý do.",
      ...(short ? ["- Đây là bài ngắn để luyện tập, không phải đề IELTS đầy đủ. Hãy cho thêm trình độ CEFR (A1–C2) và đừng trừ điểm vì bài không dài bằng bài thi."] : []),
      ...(write ? [] : ["- Đây là bản ghi chữ do máy nghe, có thể sai vài từ. Đừng chấm phát âm."]),
    ].join("\n"),
    [
      "TRẢ LỜI THEO THỨ TỰ:",
      "1. Band ước tính cho cả bài và cho từng tiêu chí (bước 0.5), mỗi tiêu chí một câu giải thích.",
      "2. Tối đa 5 lỗi quan trọng nhất: trích câu gốc, câu sửa, và giải thích ngắn vì sao.",
      "3. Hai việc nên luyện trong tuần này để tăng nửa band.",
      `4. ${write ? "Viết lại bài của tôi" : "Viết lại câu trả lời của tôi"} ở mức cao hơn khoảng một band, giữ nguyên ý của tôi.`,
    ].join("\n"),
  ].join("\n\n");
}
