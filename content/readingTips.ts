export type ReadingType = "tfng" | "ynng" | "headings" | "mcq" | "completion" | "info" | "form" | "matching";

/** Mẹo cho từng dạng câu hỏi, hiện ngay trên nhóm câu hỏi. */
export const TYPE_TIPS: Record<ReadingType, { name: string; tip: string }> = {
  tfng: { name: "True / False / Not Given", tip: "True: bài nói đúng như vậy. False: bài nói ngược lại. Not Given: bài không nhắc tới, đừng dùng hiểu biết riêng." },
  ynng: { name: "Yes / No / Not Given", tip: "Giống True/False/Not Given nhưng hỏi về ý kiến của tác giả, không phải sự thật." },
  headings: { name: "Matching headings", tip: "Đọc câu đầu và câu cuối mỗi đoạn để tìm ý chính. Tiêu đề đúng tóm cả đoạn, không chỉ một chi tiết." },
  mcq: { name: "Chọn đáp án", tip: "Gạch từ khóa trong câu hỏi, tìm đoạn chứa ý đó, rồi loại từng đáp án. Đáp án đúng thường diễn đạt lại bằng từ khác." },
  completion: { name: "Điền từ", tip: "Lấy từ nguyên văn trong bài, đúng số từ cho phép. Đoán trước loại từ cần điền (danh từ, số, động từ)." },
  form: { name: "Điền phiếu / ghi chú", tip: "Đọc trước phiếu, đoán loại thông tin (tên, số, ngày). Chú ý đánh vần và số; người nói hay đổi ý, lấy thông tin cuối cùng." },
  matching: { name: "Nối thông tin", tip: "Đọc trước danh sách lựa chọn. Bài nghe thường nhắc cả lựa chọn sai (bẫy), nghe đến hết ý rồi mới chọn." },
  info: { name: "Tìm thông tin", tip: "Đọc lướt để biết mỗi đoạn nói gì, rồi đọc kỹ đoạn có từ khóa. Câu trả lời thường nằm theo thứ tự trong bài." },
};
