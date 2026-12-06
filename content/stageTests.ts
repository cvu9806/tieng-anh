import type { Exercise } from "./types.ts";

// Bài kiểm tra cuối chặng (bản mẫu, rút gọn). Đạt từ 70% để lên chặng.
export const PASS_RATE = 0.7;

export const STAGE_TESTS: Record<number, Exercise[]> = {
  0: [
    { kind: "mcq", prompt: "They ___ my colleagues.", options: ["is", "am", "are"], answer: 2, explain: "They are." },
    { kind: "mcq", prompt: "He ___ in the sales team.", options: ["work", "works", "working"], answer: 1, explain: "He works." },
    { kind: "mcq", prompt: "I'm ___ accountant.", options: ["a", "an"], answer: 1, explain: "an accountant." },
    { kind: "mcq", prompt: "___ she work on Saturdays?", options: ["Do", "Does", "Is"], answer: 1, explain: "Does she...?" },
    { kind: "mcq", prompt: "The meeting is ___ Monday ___ 9 a.m.", options: ["on / at", "at / on", "in / at"], answer: 0, explain: "on + thứ, at + giờ." },
    { kind: "fill", prompt: "We ___ (not) work on Sundays. (dạng rút gọn)", answers: ["don't"], explain: "We don't work." },
    { kind: "fill", prompt: "Viết bằng chữ: 30 = ___", answers: ["thirty"], explain: "thirty." },
    { kind: "listen", audio: "Hello, this is Mai. My email is mai at globex dot com.", prompt: "Email của Mai:", options: ["mai@globex.com", "mai.globex@com", "mai@glob.com"], answer: 0, explain: "at = @, dot = ." },
    { kind: "listen", audio: "I usually have lunch at twelve thirty with my team.", prompt: "Người nói thường ăn trưa lúc:", options: ["12:00", "12:30", "2:30"], answer: 1, explain: "twelve thirty = 12:30." },
    { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["never", "late", "She", "is"], answer: "She is never late", explain: "Với to be, trạng từ tần suất đứng sau be." },
  ],
  1: [
    { kind: "mcq", prompt: "Please be quiet. I ___ on the phone.", options: ["talk", "am talking", "talked"], answer: 1, explain: "Đang diễn ra → am talking." },
    { kind: "mcq", prompt: "There ___ some files on your desk.", options: ["is", "are"], answer: 1, explain: "some files số nhiều → are." },
    { kind: "mcq", prompt: "Is there ___ milk in the fridge?", options: ["some", "any"], answer: 1, explain: "Câu hỏi → any." },
    { kind: "mcq", prompt: "___ you help me with this slide, please?", options: ["Could", "Do", "Are"], answer: 0, explain: "Could you...? nhờ lịch sự." },
    { kind: "mcq", prompt: "We ___ the contract last Friday.", options: ["sign", "signed", "have sign"], answer: 1, explain: "last Friday → signed." },
    { kind: "fill", prompt: "I ___ (write) the summary yesterday.", answers: ["wrote"], explain: "write → wrote." },
    { kind: "fill", prompt: "Did you ___ (call) the supplier?", answers: ["call"], explain: "Did + nguyên mẫu." },
    { kind: "listen", audio: "Sorry I'm late. I missed the bus and then it started raining.", prompt: "Vì sao người nói đến muộn?", options: ["Lỡ xe buýt", "Ngủ quên", "Kẹt xe"], answer: 0, explain: "I missed the bus." },
    { kind: "listen", audio: "There are three meeting rooms on the fifth floor, but only one has a projector.", prompt: "Bao nhiêu phòng có máy chiếu?", options: ["Một", "Ba", "Năm"], answer: 0, explain: "only one has a projector." },
    { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["working", "new", "on", "We're", "a", "project"], answer: "We're working on a new project", explain: "Hiện tại tiếp diễn." },
  ],
  2: [
    { kind: "mcq", prompt: "I ___ this report three times already.", options: ["checked", "have checked", "check"], answer: 1, explain: "already, không thời điểm → have checked." },
    { kind: "mcq", prompt: "She joined the company ___ 2019.", options: ["in", "since", "for"], answer: 0, explain: "Quá khứ đơn + in 2019." },
    { kind: "mcq", prompt: "We've worked together ___ five years.", options: ["since", "for", "in"], answer: 1, explain: "for + khoảng thời gian." },
    { kind: "mcq", prompt: "Don't worry, I ___ call the client right now.", options: ["will", "am going to", "going"], answer: 0, explain: "Quyết định ngay lúc nói → will." },
    { kind: "mcq", prompt: "This laptop is ___ than the old one.", options: ["more fast", "faster", "fastest"], answer: 1, explain: "fast → faster." },
    { kind: "mcq", prompt: "Câu kết email phù hợp:", options: ["Bye bye", "Best regards,", "See ya"], answer: 1, explain: "Best regards, trang trọng vừa phải." },
    { kind: "fill", prompt: "It was the ___ result of the year. (good)", answers: ["best"], explain: "good → the best." },
    { kind: "fill", prompt: "Have you finished the slides ___? (chưa)", answers: ["yet"], explain: "yet cuối câu hỏi." },
    { kind: "listen", audio: "Revenue rose slightly in the first quarter, but costs increased much faster, so profit actually fell.", prompt: "Lợi nhuận quý 1 thế nào?", options: ["Tăng mạnh", "Tăng nhẹ", "Giảm"], answer: 2, explain: "profit actually fell = lợi nhuận giảm." },
    { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["make", "I'm", "it", "I", "afraid", "can't"], answer: "I'm afraid I can't make it", explain: "I'm afraid I can't make it = rất tiếc mình không đến được." },
  ],
};
