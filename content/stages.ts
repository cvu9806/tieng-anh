import type { Stage } from "./types.ts";

// Theo bản lộ trình 8 chặng (bản đầu, chờ Cuong duyệt).
export const STAGES: Stage[] = [
  { id: 0, name: "Chặng 0 · Khởi động", level: "Pre-A1", band: "dưới 2.5", hours: 60, context: "Công sở",
    focus: "Phát âm, chào hỏi, số đếm, động từ to be, hiện tại đơn", outcome: "Giới thiệu bản thân, công việc và lịch làm việc bằng câu ngắn." },
  { id: 1, name: "Chặng 1 · Nền móng", level: "A1", band: "2.5 – 3.0", hours: 120, context: "Công sở",
    focus: "Hiện tại tiếp diễn, there is/are, can, quá khứ đơn", outcome: "Nói về việc đang làm, văn phòng và việc đã làm hôm qua." },
  { id: 2, name: "Chặng 2 · Giao tiếp cơ bản", level: "A2", band: "3.5 – 4.0", hours: 150, context: "Công sở",
    focus: "Hiện tại hoàn thành, tương lai, so sánh, email ngắn", outcome: "Viết email ngắn, báo cáo tiến độ, dời lịch họp." },
  { id: 3, name: "Chặng 3 · Tự tin công việc", level: "B1", band: "4.5 – 5.0", hours: 180, context: "Công sở",
    focus: "Câu điều kiện, bị động, mệnh đề quan hệ, nghe họp", outcome: "Tham gia họp, trình bày ý kiến, đọc tài liệu công việc." },
  { id: 4, name: "Chặng 4 · Vào IELTS", level: "B2", band: "5.5 – 6.0", hours: 200, context: "IELTS Academic",
    focus: "Dạng bài IELTS 4 kỹ năng, Task 1 mô tả số liệu, Task 2 cơ bản", outcome: "Làm đủ 4 phần thi ở mức 5.5–6.0." },
  { id: 5, name: "Chặng 5 · Bứt phá 6.5", level: "B2+", band: "6.5", hours: 180, context: "IELTS Academic",
    focus: "Từ vựng học thuật, liên kết ý, chiến thuật Reading/Listening", outcome: "Đạt 6.5 ổn định qua đề thi thử." },
  { id: 6, name: "Chặng 6 · Band 7+", level: "C1", band: "7.0 – 7.5", hours: 170, context: "IELTS Academic",
    focus: "Lập luận chặt, cấu trúc phức, Speaking Part 3", outcome: "Viết và nói mạch lạc, chính xác ở mức 7+." },
  { id: 7, name: "Chặng 7 · Đỉnh 8.5", level: "C1–C2", band: "8.0 – 8.5+", hours: 140, context: "IELTS Academic",
    focus: "Diễn đạt tinh tế, collocation, tốc độ và độ chính xác", outcome: "Sẵn sàng thi đạt 8.0–8.5+." },
];

export const stageById = (id: number) => STAGES.find((s) => s.id === id)!;

/** Câu nói về band của chặng. Chặng 0 là phần nền, chưa quy ra band nên không ghi "hướng tới band dưới 2.5". */
export const bandGoal = (s: Stage) => (s.id === 0 ? "phần nền, chưa tính band" : `hướng tới band ${s.band}`);
