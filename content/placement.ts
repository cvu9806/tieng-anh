import type { TestItem } from "./types.ts";
import { PLACEMENT_EXTRA } from "./placement-more.ts";

// Ngân hàng câu xếp chặng: level = số chặng (L0–L7). Mỗi mức có câu đọc hiểu / ngữ pháp / từ vựng và câu nghe.
const PLACEMENT_BASE: TestItem[] = [
  // L0
  { level: 0, skill: "grammar", kind: "mcq", prompt: "I ___ a teacher.", options: ["am", "is", "are"], answer: 0, explain: "I am." },
  { level: 0, skill: "vocab", kind: "mcq", prompt: "\"Hello, nice to ___ you.\"", options: ["meet", "see at", "know with"], answer: 0, explain: "Nice to meet you." },
  { level: 0, skill: "listening", kind: "listen", audio: "My name is Linh. I am from Vietnam.", prompt: "Linh đến từ đâu?", options: ["Việt Nam", "Nhật Bản", "Không nói"], answer: 0, explain: "I am from Vietnam." },
  // L1
  { level: 1, skill: "grammar", kind: "mcq", prompt: "She ___ to work by bus every day.", options: ["go", "goes", "going"], answer: 1, explain: "She goes." },
  { level: 1, skill: "grammar", kind: "mcq", prompt: "Yesterday we ___ a long meeting.", options: ["have", "had", "has"], answer: 1, explain: "Yesterday → had." },
  { level: 1, skill: "listening", kind: "listen", audio: "Sorry, Mr. Brown is not here. He is having lunch with a client.", prompt: "Ông Brown đang làm gì?", options: ["Họp nội bộ", "Ăn trưa với khách", "Đi công tác"], answer: 1, explain: "having lunch with a client." },
  // L2
  { level: 2, skill: "grammar", kind: "mcq", prompt: "I ___ in this company since 2020.", options: ["work", "worked", "have worked"], answer: 2, explain: "since + hiện tại hoàn thành." },
  { level: 2, skill: "vocab", kind: "mcq", prompt: "Could we ___ the meeting to Friday?", options: ["move", "remove", "delay to"], answer: 0, explain: "move a meeting to = dời họp sang." },
  { level: 2, skill: "listening", kind: "listen", audio: "The training was planned for Monday, but it has been moved to Wednesday afternoon because the trainer is ill.", prompt: "Buổi đào tạo diễn ra khi nào?", options: ["Sáng thứ Hai", "Chiều thứ Tư", "Chiều thứ Hai"], answer: 1, explain: "moved to Wednesday afternoon." },
  // L3
  { level: 3, skill: "grammar", kind: "mcq", prompt: "If we ___ the price, we will lose customers.", options: ["raise", "will raise", "raised"], answer: 0, explain: "Điều kiện loại 1: If + hiện tại đơn, will + V." },
  { level: 3, skill: "grammar", kind: "mcq", prompt: "The new system ___ by the IT team last month.", options: ["installed", "was installed", "has installing"], answer: 1, explain: "Bị động quá khứ: was + V3." },
  { level: 3, skill: "reading", kind: "mcq", prompt: "\"Remote staff must submit timesheets by Friday noon; late submissions will be processed the following month.\" Nếu nộp chiều thứ Sáu thì sao?", options: ["Không được tính", "Được xử lý tháng sau", "Bị phạt"], answer: 1, explain: "late submissions will be processed the following month." },
  // L4
  { level: 4, skill: "vocab", kind: "mcq", prompt: "The chart shows a ___ increase in sales, from 10% to 11%.", options: ["dramatic", "slight", "huge"], answer: 1, explain: "Từ 10% lên 11% là tăng nhẹ: slight." },
  { level: 4, skill: "grammar", kind: "mcq", prompt: "___ the bad weather, the event was a success.", options: ["Although", "Despite", "Because"], answer: 1, explain: "Despite + danh từ; Although + mệnh đề." },
  { level: 4, skill: "listening", kind: "listen", audio: "Students who wish to change their course must do so within the first two weeks of term, and they will need a signature from their tutor.", prompt: "Muốn đổi khóa học cần gì?", options: ["Đóng thêm phí", "Chữ ký của tutor, trong 2 tuần đầu", "Gửi email cho khoa"], answer: 1, explain: "within the first two weeks... signature from their tutor." },
  // L5
  { level: 5, skill: "vocab", kind: "mcq", prompt: "Governments should ___ measures to reduce traffic congestion.", options: ["make", "implement", "do"], answer: 1, explain: "Collocation: implement measures." },
  { level: 5, skill: "grammar", kind: "mcq", prompt: "Had I known about the delay, I ___ a later flight.", options: ["would book", "would have booked", "will have booked"], answer: 1, explain: "Đảo ngữ điều kiện loại 3." },
  { level: 5, skill: "reading", kind: "mcq", prompt: "\"While urbanisation has improved access to services, it has also exacerbated inequality.\" Tác giả cho rằng đô thị hóa:", options: ["Chỉ có lợi", "Có lợi nhưng làm bất bình đẳng tệ hơn", "Không ảnh hưởng gì"], answer: 1, explain: "exacerbated = làm trầm trọng thêm." },
  // L6
  { level: 6, skill: "vocab", kind: "mcq", prompt: "The findings ___ the hypothesis that sleep affects memory.", options: ["lend weight to", "give weight on", "put weight for"], answer: 0, explain: "lend weight to = củng cố." },
  { level: 6, skill: "grammar", kind: "mcq", prompt: "Not until the 1990s ___ widely available.", options: ["the internet became", "did the internet become", "the internet did become"], answer: 1, explain: "Not until... + đảo ngữ trợ động từ." },
  { level: 6, skill: "listening", kind: "listen", audio: "Contrary to popular belief, the decline in bee populations is not primarily due to pesticides, but rather to a combination of habitat loss and disease.", prompt: "Nguyên nhân chính khiến ong giảm theo người nói?", options: ["Thuốc trừ sâu", "Mất môi trường sống và bệnh", "Biến đổi khí hậu"], answer: 1, explain: "not primarily due to pesticides, but rather..." },
  // L7
  { level: 7, skill: "vocab", kind: "mcq", prompt: "His argument was rather ___; it relied on a single, unrepresentative case.", options: ["tenuous", "tenacious", "tentative"], answer: 0, explain: "tenuous = yếu, thiếu cơ sở." },
  { level: 7, skill: "vocab", kind: "mcq", prompt: "The policy had the ___ effect of increasing the very problem it aimed to solve.", options: ["perverse", "adverse to", "averse"], answer: 0, explain: "perverse effect = tác dụng ngược." },
  { level: 7, skill: "reading", kind: "mcq", prompt: "\"The author's equivocation on the matter does little to dispel the reader's scepticism.\" Ý chính:", options: ["Tác giả trả lời rõ ràng", "Tác giả nói nước đôi nên người đọc vẫn nghi ngờ", "Người đọc bị thuyết phục"], answer: 1, explain: "equivocation = nói nước đôi; does little to dispel = không xua tan được." },
];

/** Câu gốc + câu thêm (thêm ở cuối để giữ chỉ số câu cũ). */
export const PLACEMENT: TestItem[] = [...PLACEMENT_BASE, ...PLACEMENT_EXTRA];

export const SELF_REPORT = [
  { id: "zero", label: "Mất gốc, gần như không nhớ gì", start: 0 },
  { id: "basic", label: "Biết cơ bản, đọc được câu đơn giản", start: 1 },
  { id: "work", label: "Giao tiếp công việc được chút ít", start: 3 },
  { id: "ielts", label: "Đã học hoặc thi IELTS", start: 4 },
] as const;
