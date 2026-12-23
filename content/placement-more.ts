import type { TestItem } from "./types.ts";

// Giai đoạn 2: thêm câu xếp chặng (mỗi mức thêm 3 câu: 2 đọc/ngữ pháp/từ vựng + 1 nghe), để mỗi lần làm gặp câu khác nhau.
export const PLACEMENT_EXTRA: TestItem[] = [
  // L0
  { level: 0, skill: "vocab", kind: "mcq", prompt: "\"What's your ___?\" – \"I'm Nam.\"", options: ["name", "job", "age"], answer: 0, explain: "What's your name?" },
  { level: 0, skill: "grammar", kind: "mcq", prompt: "___ are my colleagues.", options: ["This", "These", "He"], answer: 1, explain: "These + số nhiều." },
  { level: 0, skill: "listening", kind: "listen", audio: "I work in an office. I start at eight o'clock.", prompt: "Người nói bắt đầu làm lúc mấy giờ?", options: ["7 giờ", "8 giờ", "9 giờ"], answer: 1, explain: "at eight o'clock." },
  // L1
  { level: 1, skill: "grammar", kind: "mcq", prompt: "Are there ___ chairs in the meeting room?", options: ["some", "any", "much"], answer: 1, explain: "Câu hỏi → any." },
  { level: 1, skill: "vocab", kind: "mcq", prompt: "\"Are you free on Friday?\" – \"Sorry, I'm ___ then.\"", options: ["busy", "free", "late"], answer: 0, explain: "busy = bận." },
  { level: 1, skill: "listening", kind: "listen", audio: "The training is on the fifth floor, in room five oh two, at ten thirty.", prompt: "Buổi đào tạo ở phòng nào?", options: ["502", "520", "205"], answer: 0, explain: "five oh two = 502." },
  // L2
  { level: 2, skill: "grammar", kind: "mcq", prompt: "I ___ my laptop when the lights went out.", options: ["used", "was using", "am using"], answer: 1, explain: "Quá khứ tiếp diễn bị ngắt." },
  { level: 2, skill: "grammar", kind: "mcq", prompt: "The room is too small. It isn't big ___.", options: ["enough", "too", "so"], answer: 0, explain: "adj + enough." },
  { level: 2, skill: "listening", kind: "listen", audio: "I'm afraid Ms Hoa is on holiday until Monday. Can I take a message?", prompt: "Chị Hoa đang ở đâu?", options: ["Đang họp", "Đang nghỉ phép", "Đang ăn trưa"], answer: 1, explain: "on holiday until Monday." },
  // L3
  { level: 3, skill: "grammar", kind: "mcq", prompt: "___ it was raining, the event went ahead.", options: ["Despite", "Although", "Because of"], answer: 1, explain: "Although + mệnh đề." },
  { level: 3, skill: "vocab", kind: "mcq", prompt: "Sales ___ sharply in the second quarter.", options: ["raised", "rose", "rised"], answer: 1, explain: "rise – rose." },
  { level: 3, skill: "listening", kind: "listen", audio: "We sold fifteen thousand units in the first quarter, and fifty thousand in the second.", prompt: "Quý hai bán được bao nhiêu?", options: ["15.000", "50.000", "5.000"], answer: 1, explain: "fifty (nhấn âm đầu) = 50." },
  // L4
  { level: 4, skill: "reading", kind: "mcq", prompt: "Bài: \"Some experts believe the policy works.\" Câu: \"All experts agree the policy works.\"", options: ["Cùng nghĩa", "Khác nghĩa", "Không liên quan"], answer: 1, explain: "some ≠ all." },
  { level: 4, skill: "vocab", kind: "mcq", prompt: "Paraphrase của 'buy':", options: ["purchase", "provide", "produce"], answer: 0, explain: "buy = purchase." },
  { level: 4, skill: "listening", kind: "listen", audio: "The main reason bees do well in cities is variety: parks and gardens contain hundreds of different flowers, while farms usually grow just one crop.", prompt: "Lý do chính?", options: ["Thành phố ấm hơn", "Hoa đa dạng hơn", "Ít ong hơn"], answer: 1, explain: "variety." },
  // L5
  { level: 5, skill: "grammar", kind: "mcq", prompt: "Rút gọn: 'People who live in cities...'", options: ["People lived in cities", "People living in cities", "People to live in cities"], answer: 1, explain: "Chủ động → V-ing." },
  { level: 5, skill: "vocab", kind: "mcq", prompt: "Collocation đúng:", options: ["cause damage to", "make damage to", "do damage on"], answer: 0, explain: "cause damage to." },
  { level: 5, skill: "listening", kind: "listen", audio: "While Patel believes remote work increases productivity, Novak warns that it may damage creativity.", prompt: "Ai lo ngại về sự sáng tạo?", options: ["Patel", "Novak", "Cả hai"], answer: 1, explain: "Novak warns." },
  // L6
  { level: 6, skill: "vocab", kind: "mcq", prompt: "Green spaces can ___ the effects of heatwaves.", options: ["exacerbate", "mitigate", "undermine"], answer: 1, explain: "mitigate = giảm nhẹ." },
  { level: 6, skill: "grammar", kind: "mcq", prompt: "If the city had built a metro earlier, traffic ___ so bad now.", options: ["wouldn't be", "won't be", "wouldn't have been"], answer: 0, explain: "Điều kiện hỗn hợp: quá khứ → hiện tại." },
  { level: 6, skill: "listening", kind: "listen", audio: "I was thinking about a table too, but actually a bar chart would make the differences much clearer. That's a fair point, let's do that.", prompt: "Họ chọn gì?", options: ["Bảng", "Biểu đồ cột", "Không quyết"], answer: 1, explain: "actually a bar chart... let's do that." },
  // L7
  { level: 7, skill: "vocab", kind: "mcq", prompt: "From the figures, we can ___ that demand is falling.", options: ["imply", "infer", "affect"], answer: 1, explain: "Người đọc suy ra → infer." },
  { level: 7, skill: "reading", kind: "mcq", prompt: "\"This seemingly attractive proposal has several hidden costs.\" Giọng điệu tác giả:", options: ["Hào hứng", "Hoài nghi", "Trung lập"], answer: 1, explain: "seemingly + hidden costs." },
  { level: 7, skill: "listening", kind: "listen", audio: "It has often been claimed that robots will replace most jobs. Yet history suggests that technology tends to change jobs rather than destroy them.", prompt: "Quan điểm người nói:", options: ["Robot sẽ thay hết việc làm", "Công nghệ thường làm thay đổi việc làm", "Không có ý kiến"], answer: 1, explain: "Yet history suggests..." },
  // Câu tự điền (đợt 22): không đoán mò được, nên cho biết trình độ thật rõ hơn câu chọn đáp án.
  { level: 0, skill: "grammar", kind: "fill", prompt: "He ___ my manager. (động từ to be)", answers: ["is"], explain: "He is." },
  { level: 0, skill: "vocab", kind: "fill", prompt: "Monday, Tuesday, ___, Thursday.", answers: ["Wednesday"], explain: "Thứ Tư = Wednesday." },
  { level: 1, skill: "grammar", kind: "fill", prompt: "She ___ like coffee. She drinks tea. (phủ định, hiện tại đơn)", answers: ["doesn't", "does not"], explain: "She + doesn't + V." },
  { level: 1, skill: "grammar", kind: "fill", prompt: "Last week I ___ to Da Nang for work. (go)", answers: ["went"], explain: "go → went." },
  { level: 2, skill: "grammar", kind: "fill", prompt: "This office is ___ than the old one. (big)", answers: ["bigger"], explain: "Tính từ ngắn: big → bigger than." },
  { level: 2, skill: "grammar", kind: "fill", prompt: "Have you ___ the report yet? (write)", answers: ["written"], explain: "Have + V3: write → written." },
  { level: 3, skill: "grammar", kind: "fill", prompt: "If I ___ more time, I would learn Japanese. (have)", answers: ["had"], explain: "Điều kiện loại 2: If + quá khứ đơn." },
  { level: 3, skill: "grammar", kind: "fill", prompt: "The invoices ___ sent yesterday. (bị động, quá khứ)", answers: ["were"], explain: "Số nhiều, quá khứ: were sent." },
  { level: 4, skill: "grammar", kind: "fill", prompt: "She is used to ___ in a noisy office. (work)", answers: ["working"], explain: "be used to + V-ing." },
  { level: 4, skill: "vocab", kind: "fill", prompt: "The number of visitors rose ___, from 100 to 900 in a year. (sharp → trạng từ)", answers: ["sharply"], explain: "Trạng từ bổ nghĩa cho động từ: rose sharply." },
  { level: 5, skill: "vocab", kind: "fill", prompt: "There has been a significant ___ in air quality. (improve → danh từ)", answers: ["improvement"], explain: "improve → improvement." },
  { level: 5, skill: "grammar", kind: "fill", prompt: "The report, ___ was published in May, caused a debate. (đại từ quan hệ)", answers: ["which"], explain: "Mệnh đề quan hệ không xác định, chỉ vật: which." },
  { level: 6, skill: "grammar", kind: "fill", prompt: "No sooner had the law been passed ___ protests began.", answers: ["than"], explain: "No sooner... than..." },
  { level: 6, skill: "vocab", kind: "fill", prompt: "The new rules had far-___ consequences for small firms. (reach)", answers: ["reaching"], explain: "far-reaching = có ảnh hưởng sâu rộng." },
  { level: 7, skill: "vocab", kind: "fill", prompt: "The evidence is, at ___, inconclusive. (thành ngữ: nhiều lắm cũng chỉ)", answers: ["best"], explain: "at best = nói tốt nhất thì cũng chỉ." },
  { level: 7, skill: "grammar", kind: "fill", prompt: "The board insisted that he ___ present at the hearing. (be, thể giả định)", answers: ["be"], explain: "insist that + S + V nguyên mẫu (subjunctive)." },
];
