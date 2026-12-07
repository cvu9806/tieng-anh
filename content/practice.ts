import { WRITING_EXTRA } from "./writing-more.ts";
import { WRITING_MODELS, type WritingModel } from "./writing-models.ts";
import { SPEAKING_EXTRA, SPEAKING_QUESTIONS_EXTRA, SPEAKING_SAMPLES } from "./speaking-more.ts";

// Câu luyện Nói theo chặng (đọc to, trình duyệt nhận dạng và so khớp).
const SPEAKING_BASE: Record<number, string[]> = {
  0: ["Hi, I'm Lan. Nice to meet you.", "I'm an engineer.", "I start work at eight thirty.", "The meeting is on Monday at nine.", "Does she work from home?", "My email is lan at abc dot com."],
  1: ["I'm working on the sales report.", "Could you send me the file, please?", "There are ten people in my team.", "We met the client last week.", "Sorry, I can't join the call at three.", "Did you finish the slides?"],
  3: ["If you sign today, we'll cover the shipping.", "The issue has already been fixed.", "She's the designer who created our logo.", "I see your point, but the deadline is too tight.", "Unless the client confirms, we'll postpone the launch.", "Sorry to interrupt, but we only have five minutes left."],
  4: ["The number of tourists rose sharply over the period.", "There was a gradual decline in car sales.", "To be honest, I don't cook very often.", "It depends on the weather.", "Overall, prices fluctuated before peaking in March.", "I'd say the main reason is convenience."],
  5: ["Admittedly, remote work can feel isolating.", "The benefits clearly outweigh the drawbacks.", "Governments should take measures to tackle air pollution.", "The main reason I support this view is cost.", "I'd like to talk about a skill I picked up at work.", "Since then, I've used it almost every week."],
  6: ["It could be argued that tourism damages local culture.", "Not only does exercise improve health, but it also reduces stress.", "What matters most is the quality of teaching.", "Whereas our parents stayed in one job, we change every few years.", "It's hard to say for sure, but I suppose people value flexibility more.", "That said, this trend might slow down in the long run."],
  7: ["Social media is a double-edged sword.", "It took me a while to get the hang of it.", "To be fair, the policy has done little to reduce traffic.", "Such measures, however, are costly to enforce.", "Off the top of my head, I'd say about half of my colleagues.", "Rising rents have fuelled public frustration."],
  2: ["I've already sent the proposal.", "Could we move the meeting to Thursday?", "Sales in May were higher than in April.", "I'm afraid I can't make it on Tuesday.", "She has worked here for three years.", "I'll send you the agenda tonight."],
};

export const SPEAKING: Record<number, string[]> = Object.fromEntries(
  Object.entries(SPEAKING_BASE).map(([k, v]) => [k, [...v, ...(SPEAKING_EXTRA[Number(k)] ?? [])]]),
);

export type WritingPrompt = { id: string; stage: number; title: string; task: string; minWords: number; tips: string[]; model?: WritingModel };

const WRITING_BASE: WritingPrompt[] = [
  { id: "w0-intro", stage: 0, title: "Giới thiệu bản thân", minWords: 30,
    task: "Write 4–6 sentences to introduce yourself to a new team: your name, your job, your working hours and one thing you do every day.",
    tips: ["Dùng I'm / I work in...", "Dùng hiện tại đơn cho thói quen", "Có ít nhất 1 từ tần suất (usually, always...)"] },
  { id: "w1-yesterday", stage: 1, title: "Hôm qua bạn đã làm gì", minWords: 50,
    task: "Write a short message to your manager about what you did yesterday at work and what you are working on today.",
    tips: ["Quá khứ đơn cho hôm qua", "Hiện tại tiếp diễn cho việc đang làm", "Nối ý bằng and, then, but"] },
  { id: "w2-reschedule", stage: 2, title: "Email dời lịch họp", minWords: 70,
    task: "Write an email to a client. You can't attend the meeting on Tuesday. Explain why, suggest a new time, and say what you will send before the meeting.",
    tips: ["Theo khung 4 phần: chào, lý do, đề xuất, kết", "I'm afraid... / Could we...?", "will cho lời hứa gửi tài liệu"] },
  { id: "w3-proposal", stage: 3, title: "Đề xuất cải tiến", minWords: 120,
    task: "Write an email to your manager proposing one change to improve your team's work. Explain the problem, your idea, and what would happen if the company tried it.",
    tips: ["Câu điều kiện: If we..., we would/will...", "Bị động để mô tả hiện trạng: Reports are checked manually...", "Kết bằng đề nghị hành động cụ thể"] },
  { id: "w4-task1", stage: 4, title: "IELTS Task 1 (mẫu)", minWords: 150,
    task: "The line graph shows the number of international visitors to a city from 2015 to 2020: 20,000 in 2015, 26,000 in 2016, 31,000 in 2017, 30,000 in 2018, 36,000 in 2019 and 40,000 in 2020. Summarise the information by selecting and reporting the main features.",
    tips: ["Câu mở: paraphrase đề bài", "Overview: xu hướng chính (tăng gấp đôi)", "Thân bài: số liệu cụ thể, chú ý năm 2018 giảm nhẹ"] },
  { id: "w4-task2", stage: 4, title: "IELTS Task 2 (mẫu)", minWords: 250,
    task: "Some people believe that working from home is better for both employees and companies. To what extent do you agree or disagree?",
    tips: ["Mở bài nêu rõ quan điểm", "2 đoạn thân bài, mỗi đoạn 1 ý chính + ví dụ", "Kết luận nhắc lại quan điểm"] },
  { id: "w5-task1-bar", stage: 5, title: "Task 1: biểu đồ cột so sánh", minWords: 150,
    task: "The bar chart shows the percentage of employees working from home at least one day a week in three countries in 2015 and 2023. Country A: 12% (2015), 38% (2023). Country B: 20% (2015), 25% (2023). Country C: 8% (2015), 41% (2023). Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    tips: ["Overview: cả 3 nước đều tăng, C tăng mạnh nhất và vượt lên dẫn đầu", "So sánh, đừng liệt kê: whereas, compared with, by contrast", "Không nêu ý kiến hay nguyên nhân"] },
  { id: "w5-discuss", stage: 5, title: "Task 2: Discuss both views", minWords: 250,
    task: "Some people think that university education should be free for everyone. Others believe students should pay for their own studies. Discuss both views and give your own opinion.",
    tips: ["Nêu ý kiến ngay mở bài: While some argue..., I believe...", "Thân bài 1 viết công bằng cho phía bạn không chọn", "Thân bài 2 là phía bạn chọn, lý do mạnh hơn"] },
  { id: "w6-problem", stage: 6, title: "Task 2: Nguyên nhân và giải pháp", minWords: 250,
    task: "In many cities, young people cannot afford to buy a home. What are the causes of this problem, and what measures could be taken to solve it?",
    tips: ["Mỗi thân bài một phần: nguyên nhân, giải pháp", "Giải pháp phải khớp với nguyên nhân đã nêu", "Dùng hedging: may, tend to, to some extent"] },
  { id: "w6-task1-process", stage: 6, title: "Task 1: quy trình", minWords: 150,
    task: "The diagram shows how coffee is produced: (1) coffee cherries are picked by hand, (2) the cherries are dried in the sun for two weeks, (3) the beans are separated from the fruit, (4) the beans are roasted at 200°C, (5) the beans are ground, (6) the coffee is packed and shipped. Summarise the information by selecting and reporting the main features.",
    tips: ["Overview: có bao nhiêu bước, bắt đầu và kết thúc ở đâu", "Dùng bị động: are picked, are dried", "Từ nối trình tự: first, once, after that, finally"] },
  { id: "w7-twopart", stage: 7, title: "Task 2: câu hỏi hai phần", minWords: 250,
    task: "Many people now prefer to shop online rather than in physical stores. Why is this the case? Is this a positive or negative development?",
    tips: ["Trả lời đủ cả hai câu hỏi, mỗi câu một đoạn", "Nối câu bằng quy chiếu: This shift, Such convenience", "Kết luận nêu rõ tích cực hay tiêu cực"] },
  { id: "w7-advdis", stage: 7, title: "Task 2: lợi có lớn hơn hại", minWords: 250,
    task: "Artificial intelligence is increasingly used to make decisions in hiring and recruitment. Do the advantages of this development outweigh the disadvantages?",
    tips: ["Trả lời thẳng: outweigh hay không", "Từ vựng chính xác: bias, transparency, accountability", "Tránh lỗi danh từ không đếm được: research, evidence"] },
];

/** Đề Viết theo chặng, kèm bài mẫu (nếu có). */
export const WRITING: WritingPrompt[] = [...WRITING_BASE, ...WRITING_EXTRA]
  .sort((a, b) => a.stage - b.stage)
  .map((w) => ({ ...w, model: WRITING_MODELS[w.id] }));

// Câu hỏi Speaking để trả lời tự do. Part 1 từ chặng 3, Part 2 (thẻ đề) từ chặng 4, Part 3 từ chặng 5.
export type SpeakingQuestion = { id: string; part: 1 | 2 | 3; q: string; cue?: string[]; sample?: string };

const SPEAKING_QUESTIONS_BASE: SpeakingQuestion[] = [
  { id: "p1-job", part: 1, q: "Do you work or are you a student?" },
  { id: "p1-like", part: 1, q: "What do you like most about your job?" },
  { id: "p1-commute", part: 1, q: "How do you usually get to work?" },
  { id: "p1-time", part: 1, q: "Do you prefer working in the morning or in the evening? Why?" },
  { id: "p1-weekend", part: 1, q: "What do you usually do at the weekend?" },
  { id: "p1-english", part: 1, q: "Is it easy to learn English in your country?" },
  { id: "p1-cook", part: 1, q: "Do you like cooking? Why or why not?" },
  { id: "p1-phone", part: 1, q: "How often do you use your phone for work?" },
  { id: "p2-skill", part: 2, q: "Describe a skill you learned at work.",
    cue: ["what the skill is", "how you learned it", "how often you use it", "and explain why it is useful to you"] },
  { id: "p2-person", part: 2, q: "Describe a person who has helped you in your career.",
    cue: ["who this person is", "how you know them", "what they did to help you", "and explain how you felt about their help"] },
  { id: "p2-place", part: 2, q: "Describe a place in your city where you like to relax.",
    cue: ["where it is", "how often you go there", "what you do there", "and explain why you find it relaxing"] },
  { id: "p2-change", part: 2, q: "Describe a change that made your life better.",
    cue: ["what the change was", "when it happened", "how it affected you", "and explain why it was positive"] },
  { id: "p3-skill-school", part: 3, q: "Should schools teach practical skills, like managing money, rather than academic subjects?" },
  { id: "p3-skill-ai", part: 3, q: "Which jobs do you think will be most affected by artificial intelligence in the next twenty years?" },
  { id: "p3-mentor", part: 3, q: "Why do some young employees find it hard to ask for help at work?" },
  { id: "p3-career", part: 3, q: "Is it better to stay with one company for a long time or to change jobs regularly?" },
  { id: "p3-city", part: 3, q: "How have public spaces in cities changed compared to twenty years ago?" },
  { id: "p3-stress", part: 3, q: "Why do people in big cities seem to feel more stressed than those in the countryside?" },
  { id: "p3-change", part: 3, q: "Why are some people resistant to change, even when it is likely to benefit them?" },
  { id: "p3-tech", part: 3, q: "Do you think technology has made people's working lives better or worse overall?" },
];

export const SPEAKING_QUESTIONS: SpeakingQuestion[] = [...SPEAKING_QUESTIONS_BASE, ...SPEAKING_QUESTIONS_EXTRA]
  .map((q) => ({ ...q, sample: SPEAKING_SAMPLES[q.id] }));

export const speakingQuestion = (id: string) => SPEAKING_QUESTIONS.find((x) => x.id === id);
