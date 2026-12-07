import type { Exercise } from "./types.ts";
import { READING_IELTS } from "./reading-ielts.ts";

// Luyện Đọc theo chặng. Mỗi bài: đoạn văn (đánh nhãn A, B, C... khi có dạng Matching headings) + các nhóm câu hỏi.
// Câu hỏi chỉ dùng mcq và fill để chấm bằng lib/grade. True/False/Not Given là mcq 3 lựa chọn cố định.
export type ReadingQ = Extract<Exercise, { kind: "mcq" } | { kind: "fill" }>;
import type { ReadingType } from "./readingTips.ts";
export type { ReadingType } from "./readingTips.ts";
export { TYPE_TIPS } from "./readingTips.ts";
export type ReadingSection = { type: ReadingType; instruction: string; questions: ReadingQ[] };
export type ReadingPassage = {
  id: string;
  stage: number;
  title: string;
  titleVi: string;
  minutes: number; // thời gian khuyên dùng
  paragraphs: { label?: string; text: string }[];
  sections: ReadingSection[];
};

export const TFNG = ["True", "False", "Not Given"];
export const YNNG = ["Yes", "No", "Not Given"];


const tf = (prompt: string, answer: 0 | 1 | 2, explain: string): ReadingQ => ({ kind: "mcq", prompt, options: TFNG, answer, explain });

const H4 = ["i. How the experiment worked", "ii. Encouraging results", "iii. Limits of the idea", "iv. Why workers want more money"];

const BASIC: ReadingPassage[] = [
  {
    id: "r0-notice", stage: 0, title: "Office notice", titleVi: "Thông báo ở văn phòng", minutes: 5,
    paragraphs: [
      { text: "NOTICE: The office is closed on Friday, 1 May." },
      { text: "The lift is not working today. Please use the stairs." },
      { text: "The meeting room is free in the afternoon. To book it, email Lan at lan@abc.vn." },
      { text: "Coffee and tea are in the kitchen. The kitchen is on the second floor." },
    ],
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "When is the office closed?", options: ["Monday", "Friday", "Sunday"], answer: 1, explain: "\"The office is closed on Friday, 1 May.\"" },
        { kind: "mcq", prompt: "What is not working today?", options: ["The lift", "The printer", "The phone"], answer: 0, explain: "\"The lift is not working today.\"" },
        { kind: "mcq", prompt: "Who do you email to book the meeting room?", options: ["Mai", "Lan", "The manager"], answer: 1, explain: "\"email Lan at lan@abc.vn\"." },
      ] },
      { type: "completion", instruction: "Điền MỘT từ trong bài.", questions: [
        { kind: "fill", prompt: "The kitchen is on the second ___.", answers: ["floor"], explain: "\"on the second floor\"." },
        { kind: "fill", prompt: "Please use the ___.", answers: ["stairs"], explain: "\"Please use the stairs.\"" },
      ] },
    ],
  },
  {
    id: "r1-email", stage: 1, title: "A new colleague", titleVi: "Email giới thiệu đồng nghiệp mới", minutes: 6,
    paragraphs: [
      { text: "Hi team," },
      { text: "I'm happy to tell you that Nam is joining our sales team on Monday. He worked at a bank for three years, and before that he was a teacher." },
      { text: "Nam lives in Long Bien, so he takes the bus to work. He likes football and he plays every Saturday morning." },
      { text: "On Monday, we are having lunch together at the Thai restaurant near the office. Please come and say hello. Lunch starts at twelve, and the company is paying." },
      { text: "Thanks,\nHoa (Sales Manager)" },
    ],
    sections: [
      { type: "tfng", instruction: "Đúng (True), sai (False) hay bài không nói (Not Given)?", questions: [
        tf("Nam is joining the sales team.", 0, "\"Nam is joining our sales team on Monday.\""),
        tf("Nam was a teacher before he worked at a bank.", 0, "\"before that he was a teacher\": làm giáo viên trước, rồi mới làm ngân hàng."),
        tf("Nam drives to work.", 1, "\"he takes the bus to work\": đi xe buýt, nên câu này sai (False)."),
        tf("Nam is married.", 2, "Bài không nói gì về chuyện gia đình của Nam, nên là Not Given."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "When does Nam play football?", options: ["Every evening", "On Saturday mornings", "On Sundays"], answer: 1, explain: "\"he plays every Saturday morning\"." },
        { kind: "mcq", prompt: "Who is paying for lunch?", options: ["Nam", "Each person", "The company"], answer: 2, explain: "\"the company is paying\"." },
      ] },
    ],
  },
  {
    id: "r2-coworking", stage: 2, title: "Coworking spaces", titleVi: "Văn phòng chia sẻ", minutes: 8,
    paragraphs: [
      { text: "In the past five years, coworking spaces have become popular in Ho Chi Minh City and Hanoi. A coworking space is a large office where people from different companies rent a desk by the day or by the month." },
      { text: "Most users are freelancers and small start-ups. They say that coworking is cheaper than renting a private office, and it is easier to meet people who can help their business. Some large companies have also started to use these spaces for staff who don't need to come to the main office every day." },
      { text: "However, coworking is not for everyone. These offices can be noisy, and it is sometimes hard to find a quiet place for a phone call. A desk in the city centre costs around three million dong a month, which is still expensive for students." },
    ],
    sections: [
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("People can rent a desk for just one day.", 0, "\"rent a desk by the day or by the month\"."),
        tf("Most coworking users work for large companies.", 1, "\"Most users are freelancers and small start-ups\": ngược với câu hỏi."),
        tf("Coworking spaces are always quiet.", 1, "\"These offices can be noisy\": bài nói ngược lại."),
        tf("Coworking spaces are more popular in Hanoi than in Ho Chi Minh City.", 2, "Bài chỉ nói phổ biến ở cả hai thành phố, không so sánh."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "Users say coworking makes it easier to meet people who can help their ___.", answers: ["business"], explain: "\"meet people who can help their business\"." },
        { kind: "fill", prompt: "It can be hard to find a quiet place for a ___.", answers: ["phone call"], explain: "\"a quiet place for a phone call\"." },
      ] },
    ],
  },
  {
    id: "r2-sleep", stage: 2, title: "Sleep and work", titleVi: "Giấc ngủ và công việc", minutes: 8,
    paragraphs: [
      { text: "Doctors say that adults need seven to nine hours of sleep every night. But a recent survey of office workers in Vietnam found that more than half of them sleep less than six hours." },
      { text: "The main reason is phones. Many people check social media or watch videos in bed, and the blue light from the screen makes it harder to fall asleep. Long working hours and long journeys to work are other reasons." },
      { text: "Not getting enough sleep has a clear effect at work. People who sleep badly make more mistakes and find it harder to concentrate in meetings. To sleep better, experts suggest putting your phone in another room and going to bed at the same time every night, even at the weekend." },
    ],
    sections: [
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Adults need at least seven hours of sleep.", 0, "\"adults need seven to nine hours\"."),
        tf("Most office workers in the survey sleep more than six hours.", 1, "\"more than half of them sleep less than six hours\"."),
        tf("Women sleep less than men.", 2, "Bài không so sánh nam và nữ."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "What is the main reason people sleep less?", options: ["Long journeys", "Their phones", "Noise"], answer: 1, explain: "\"The main reason is phones.\"" },
        { kind: "mcq", prompt: "What do experts suggest?", options: ["Going to bed later at the weekend", "Keeping your phone in another room", "Sleeping in the afternoon"], answer: 1, explain: "\"putting your phone in another room\"." },
        { kind: "mcq", prompt: "What happens to people who sleep badly?", options: ["They make more mistakes", "They work longer hours", "They go to more meetings"], answer: 0, explain: "\"People who sleep badly make more mistakes\"." },
      ] },
    ],
  },
  {
    id: "r3-fourday", stage: 3, title: "The four-day week", titleVi: "Tuần làm việc 4 ngày", minutes: 10,
    paragraphs: [
      { label: "A", text: "In 2022, around 60 companies in the UK took part in a six-month trial of a four-day working week. Staff kept the same salary but worked 80% of their usual hours. The aim was to find out whether people could do the same amount of work in less time." },
      { label: "B", text: "The results were mostly positive. Most companies said that productivity stayed the same or even improved. Employees reported less stress and better sleep, and fewer people left their jobs during the trial. At the end, more than 90% of the companies decided to continue with the new schedule." },
      { label: "C", text: "However, the four-day week does not suit every type of business. Hospitals, shops and restaurants need staff every day, so they would have to hire more people. Critics also point out that the companies in the trial chose to take part, so they may have been more likely to succeed." },
    ],
    sections: [
      { type: "headings", instruction: "Chọn tiêu đề đúng cho mỗi đoạn.", questions: [
        { kind: "mcq", prompt: "Paragraph A", options: H4, answer: 0, explain: "Đoạn A mô tả cách thử nghiệm: 60 công ty, 6 tháng, 80% giờ làm." },
        { kind: "mcq", prompt: "Paragraph B", options: H4, answer: 1, explain: "Đoạn B: \"The results were mostly positive\"." },
        { kind: "mcq", prompt: "Paragraph C", options: H4, answer: 2, explain: "Đoạn C nói ý tưởng không hợp mọi ngành và lời phê bình: giới hạn của ý tưởng." },
      ] },
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Employees received less money during the trial.", 1, "\"Staff kept the same salary\"."),
        tf("Fewer employees resigned during the trial.", 0, "\"fewer people left their jobs\": left their jobs = resigned."),
        tf("The trial was organised by the UK government.", 2, "Bài không nói ai tổ chức thử nghiệm."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "Hospitals and shops would need to ___ more people.", answers: ["hire"], explain: "\"they would have to hire more people\"." },
      ] },
    ],
  },
  {
    id: "r3-plastic", stage: 3, title: "Plastic in the ocean", titleVi: "Rác nhựa trên biển", minutes: 10,
    paragraphs: [
      { text: "Every year, around eight million tonnes of plastic end up in the ocean. Much of it comes from rivers in Asia and Africa, where waste collection services are limited. Once in the sea, plastic breaks into very small pieces, called microplastics, which fish and birds often mistake for food." },
      { text: "Several countries have introduced laws to reduce plastic waste. Kenya banned plastic bags in 2017, with large fines for anyone who uses them. In Vietnam, some supermarkets have started wrapping vegetables in banana leaves instead of plastic." },
      { text: "Scientists say that clean-up projects are useful but cannot solve the problem alone. A Dutch organisation has built floating barriers to collect plastic from rivers before it reaches the sea. Still, experts agree that the most effective solution is to produce less plastic in the first place." },
    ],
    sections: [
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Most ocean plastic comes from Europe.", 1, "\"Much of it comes from rivers in Asia and Africa\"."),
        tf("Birds sometimes eat microplastics.", 0, "\"fish and birds often mistake for food\"."),
        tf("Kenya's ban on plastic bags has been completely successful.", 2, "Bài chỉ nói Kenya cấm và phạt nặng, không đánh giá kết quả."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "What do some Vietnamese supermarkets use instead of plastic?", options: ["Paper bags", "Banana leaves", "Glass boxes"], answer: 1, explain: "\"wrapping vegetables in banana leaves\"." },
        { kind: "mcq", prompt: "According to experts, the best solution is to", options: ["build more barriers", "clean the beaches", "make less plastic"], answer: 2, explain: "\"the most effective solution is to produce less plastic\"." },
      ] },
      { type: "completion", instruction: "Điền MỘT từ trong bài.", questions: [
        { kind: "fill", prompt: "The Dutch barriers collect plastic from ___.", answers: ["rivers"], explain: "\"collect plastic from rivers before it reaches the sea\"." },
      ] },
    ],
  },
];

export const READING: ReadingPassage[] = [...BASIC, ...READING_IELTS].sort((a, b) => a.stage - b.stage);
export const readingById = (id: string) => READING.find((r) => r.id === id);
export const questionsOf = (r: ReadingPassage) => r.sections.flatMap((s) => s.questions);
