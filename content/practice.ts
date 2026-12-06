// Câu luyện Nói theo chặng (đọc to, trình duyệt nhận dạng và so khớp).
export const SPEAKING: Record<number, string[]> = {
  0: ["Hi, I'm Lan. Nice to meet you.", "I'm an engineer.", "I start work at eight thirty.", "The meeting is on Monday at nine.", "Does she work from home?", "My email is lan at abc dot com."],
  1: ["I'm working on the sales report.", "Could you send me the file, please?", "There are ten people in my team.", "We met the client last week.", "Sorry, I can't join the call at three.", "Did you finish the slides?"],
  3: ["If you sign today, we'll cover the shipping.", "The issue has already been fixed.", "She's the designer who created our logo.", "I see your point, but the deadline is too tight.", "Unless the client confirms, we'll postpone the launch.", "Sorry to interrupt, but we only have five minutes left."],
  4: ["The number of tourists rose sharply over the period.", "There was a gradual decline in car sales.", "To be honest, I don't cook very often.", "It depends on the weather.", "Overall, prices fluctuated before peaking in March.", "I'd say the main reason is convenience."],
  2: ["I've already sent the proposal.", "Could we move the meeting to Thursday?", "Sales in May were higher than in April.", "I'm afraid I can't make it on Tuesday.", "She has worked here for three years.", "I'll send you the agenda tonight."],
};

export type WritingPrompt = { id: string; stage: number; title: string; task: string; minWords: number; tips: string[] };

export const WRITING: WritingPrompt[] = [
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
];

// Câu hỏi Speaking Part 1 để trả lời tự do (từ chặng 3).
export const SPEAKING_QUESTIONS: string[] = [
  "Do you work or are you a student?",
  "What do you like most about your job?",
  "How do you usually get to work?",
  "Do you prefer working in the morning or in the evening? Why?",
  "What do you usually do at the weekend?",
  "Is it easy to learn English in your country?",
  "Do you like cooking? Why or why not?",
  "How often do you use your phone for work?",
];
