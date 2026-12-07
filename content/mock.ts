import type { Exercise } from "./types.ts";
import { MORE_MOCKS } from "./mock-more.ts";

// Đề thi thử rút gọn đủ 4 kỹ năng (khoảng 60 phút). Nghe và Đọc chấm tự động, Viết và Nói dùng bộ chấm có sẵn.
// Câu hỏi Nghe/Đọc chỉ dùng kiểu mcq và fill (không có audio riêng: audio là cả đoạn của phần thi).
export type MockQuestion = Extract<Exercise, { kind: "mcq" } | { kind: "fill" }>;
export type MockPart = { title: string; intro: string; text: string; questions: MockQuestion[] };
export type MockTest = {
  id: string;
  title: string;
  minStage: number; // khuyên làm từ chặng này
  listening: MockPart[];
  reading: MockPart[];
  writing: { task: string; minWords: number; minutes: number };
  speaking: { part: 1 | 2 | 3; q: string; cue?: string[] }[];
};

export const MOCK_TESTS: MockTest[] = [
  {
    id: "mock-1",
    title: "Đề thi thử 1",
    minStage: 4,
    listening: [
      {
        title: "Part 1 · Đăng ký phòng gym",
        intro: "Bạn nghe cuộc gọi giữa nhân viên phòng gym và một khách hàng. Nghe tối đa 2 lần.",
        text:
          "Mark: Good morning, City Fitness, this is Mark speaking. How can I help? " +
          "Linh: Hi, I'd like to sign up for a membership. Mark: Sure. Can I have your surname, please? Linh: It's Tran, T R A N. Mark: Thank you. " +
          "We have two options. The standard membership is thirty-five dollars a month, and the premium one is fifty dollars, which includes the swimming pool. " +
          "Linh: I'll take the standard one, I don't really swim. Mark: No problem. When would you like to start? Linh: Next Monday, if possible. Mark: That's fine. " +
          "And how did you hear about us? Linh: A colleague recommended you, actually. Mark: Great. Please bring a photo ID when you come in, and we'll give you a free towel on your first visit.",
        questions: [
          { kind: "fill", prompt: "Surname: ___", answers: ["Tran"], explain: "T R A N." },
          { kind: "mcq", prompt: "Gói khách chọn giá bao nhiêu mỗi tháng?", options: ["$35", "$50", "$15"], answer: 0, explain: "standard membership is thirty-five dollars." },
          { kind: "mcq", prompt: "Gói premium có thêm gì?", options: ["Huấn luyện viên riêng", "Bể bơi", "Khăn miễn phí"], answer: 1, explain: "which includes the swimming pool." },
          { kind: "fill", prompt: "Start date: next ___", answers: ["Monday"], explain: "Next Monday." },
          { kind: "mcq", prompt: "Khách biết đến phòng gym qua đâu?", options: ["Quảng cáo", "Đồng nghiệp giới thiệu", "Mạng xã hội"], answer: 1, explain: "A colleague recommended you." },
          { kind: "fill", prompt: "Bring a photo ___ on your first visit.", answers: ["ID"], explain: "bring a photo ID." },
        ],
      },
      {
        title: "Part 4 · Bài giảng về ngủ trưa",
        intro: "Bạn nghe một đoạn bài giảng ngắn. Nghe tối đa 2 lần.",
        text:
          "Today I want to talk about napping at work. In the past, many managers saw an afternoon nap as a sign of laziness. " +
          "However, research now suggests that a short nap of around twenty minutes can improve alertness and reduce mistakes. " +
          "The key word here is short. Naps longer than thirty minutes tend to leave people feeling groggy, because they enter deep sleep. " +
          "Let's move on to the workplace. Several technology firms have introduced quiet rooms where staff can rest. " +
          "What's surprising is that these rooms are used most on Wednesdays, not Fridays as you might expect. " +
          "To sum up, a short nap appears to be a cheap and effective way to improve performance, although more long-term studies are needed.",
        questions: [
          { kind: "mcq", prompt: "Trước đây nhiều quản lý coi ngủ trưa là gì?", options: ["Dấu hiệu lười biếng", "Quyền lợi nhân viên", "Cách giảm stress"], answer: 0, explain: "a sign of laziness." },
          { kind: "fill", prompt: "An ideal nap lasts about ___ minutes. (số)", answers: ["20", "twenty"], explain: "around twenty minutes." },
          { kind: "mcq", prompt: "Vì sao ngủ quá 30 phút làm người mệt?", options: ["Do ăn trưa quá no", "Do đi vào giấc ngủ sâu", "Do phòng quá ồn"], answer: 1, explain: "because they enter deep sleep." },
          { kind: "fill", prompt: "Some technology firms have quiet ___ for staff.", answers: ["rooms"], explain: "quiet rooms." },
          { kind: "mcq", prompt: "Phòng nghỉ được dùng nhiều nhất vào ngày nào?", options: ["Thứ Hai", "Thứ Tư", "Thứ Sáu"], answer: 1, explain: "used most on Wednesdays, not Fridays." },
          { kind: "mcq", prompt: "Kết luận của người giảng:", options: ["Ngủ trưa đã được chứng minh hoàn toàn", "Ngủ trưa ngắn có vẻ hiệu quả nhưng cần thêm nghiên cứu dài hạn", "Không nên ngủ trưa"], answer: 1, explain: "appears to be... although more long-term studies are needed." },
        ],
      },
    ],
    reading: [
      {
        title: "Passage 1 · Thành phố bọt biển",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "A. Every rainy season, streets in many Asian cities turn into rivers. Traditional drainage systems, built to move water away as fast as possible, are struggling to cope with heavier storms.\n\n" +
          "B. The 'sponge city' approach takes the opposite view. Instead of pushing rainwater into pipes, it aims to absorb, store and reuse it. Parks are designed to flood safely, roofs are covered with plants, and pavements are made of materials that let water soak through.\n\n" +
          "C. China launched a national sponge city programme in 2015, with the goal that 80% of urban areas would absorb and reuse at least 70% of rainwater by 2030. Early results have been mixed. Some districts have seen far less flooding, but critics argue that the scheme has been too expensive for smaller cities.\n\n" +
          "D. Supporters point out that the benefits go beyond flood control. Green spaces lower summer temperatures, improve air quality and give residents more places to exercise. In the long run, they argue, these gains will outweigh the initial costs.",
        questions: [
          { kind: "mcq", prompt: "Đoạn A chủ yếu nói về:", options: ["Lịch sử thành phố châu Á", "Hệ thống thoát nước cũ không theo kịp mưa lớn", "Giá nhà ở thành phố"], answer: 1, explain: "Traditional drainage systems... are struggling to cope." },
          { kind: "mcq", prompt: "Tiêu đề phù hợp nhất cho đoạn B:", options: ["A different philosophy of water", "The cost of new pavements", "Why parks are popular"], answer: 0, explain: "takes the opposite view: hấp thụ thay vì đẩy nước đi." },
          { kind: "fill", prompt: "China's programme started in ___. (năm)", answers: ["2015"], explain: "launched... in 2015." },
          { kind: "mcq", prompt: "'Sponge cities have completely solved flooding in China.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "Early results have been mixed." },
          { kind: "mcq", prompt: "'Critics say the scheme costs too much for smaller cities.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "too expensive for smaller cities." },
          { kind: "mcq", prompt: "'Vietnam plans to copy the Chinese programme.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Bài không nhắc tới Việt Nam." },
          { kind: "fill", prompt: "Green spaces lower summer ___ and improve air quality.", answers: ["temperatures"], explain: "lower summer temperatures." },
        ],
      },
      {
        title: "Passage 2 · Tuần làm việc 4 ngày",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "In 2022, around seventy British companies took part in a six-month trial of a four-day working week, with no reduction in pay. Employees were expected to maintain the same level of output in fewer hours.\n\n" +
          "By the end of the trial, the vast majority of the companies chose to continue with the new schedule. Staff reported lower levels of stress and burnout, and the number of sick days fell by around two thirds. Revenue, on average, remained broadly the same.\n\n" +
          "Nevertheless, the model is not suitable for every business. Firms that must be open seven days a week, such as hospitals and restaurants, found it harder to adapt, and some managers complained that meetings had simply become shorter rather than more productive. Researchers also caution that the participating firms volunteered, so they may have been more likely to succeed than a typical company.",
        questions: [
          { kind: "fill", prompt: "The trial lasted ___ months. (số)", answers: ["6", "six"], explain: "six-month trial." },
          { kind: "mcq", prompt: "Trong thử nghiệm, lương nhân viên:", options: ["Giảm 20%", "Giữ nguyên", "Tăng"], answer: 1, explain: "with no reduction in pay." },
          { kind: "mcq", prompt: "Số ngày nghỉ ốm thay đổi thế nào?", options: ["Giảm khoảng hai phần ba", "Tăng gấp đôi", "Không đổi"], answer: 0, explain: "fell by around two thirds." },
          { kind: "mcq", prompt: "'Company revenue increased sharply during the trial.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "remained broadly the same." },
          { kind: "mcq", prompt: "Loại doanh nghiệp nào khó áp dụng hơn?", options: ["Công ty phần mềm", "Nơi phải mở cửa 7 ngày/tuần", "Công ty nhỏ"], answer: 1, explain: "open seven days a week, such as hospitals and restaurants." },
          { kind: "mcq", prompt: "Vì sao nhà nghiên cứu thận trọng với kết quả?", options: ["Thử nghiệm quá ngắn", "Các công ty tự nguyện tham gia nên dễ thành công hơn", "Số liệu bị mất"], answer: 1, explain: "the participating firms volunteered." },
        ],
      },
    ],
    writing: {
      task: "Some people believe that companies should allow all employees to work from home at least two days a week. To what extent do you agree or disagree? Give reasons for your answer and include any relevant examples from your own knowledge or experience.",
      minWords: 250, minutes: 30,
    },
    speaking: [
      { part: 1, q: "What do you do to relax after work?" },
      { part: 2, q: "Describe a time when you had to learn something quickly.", cue: ["what you had to learn", "why you had to learn it quickly", "how you learned it", "and explain how you felt about the experience"] },
      { part: 3, q: "Do you think people today need to learn new skills more often than in the past? Why?" },
    ],
  },
  {
    id: "mock-2",
    title: "Đề thi thử 2",
    minStage: 5,
    listening: [
      {
        title: "Part 2 · Giới thiệu bảo tàng",
        intro: "Bạn nghe hướng dẫn viên giới thiệu một bảo tàng. Nghe tối đa 2 lần.",
        text:
          "Welcome to the Riverside Museum. Before we start, a few practical points. The museum is open from nine to five every day except Monday. " +
          "Cloakrooms are on the ground floor, next to the main entrance, and they are free. The café is on the top floor, and from there you get a wonderful view of the old harbour. " +
          "Our most popular exhibition, on the history of shipbuilding, is on the first floor. Please note that photography is allowed everywhere except in the gallery of paintings on the second floor. " +
          "Finally, guided tours in Vietnamese and Korean start at eleven, and the tour lasts about forty-five minutes.",
        questions: [
          { kind: "mcq", prompt: "Bảo tàng đóng cửa ngày nào?", options: ["Chủ nhật", "Thứ Hai", "Thứ Sáu"], answer: 1, explain: "every day except Monday." },
          { kind: "mcq", prompt: "Phòng gửi đồ ở đâu?", options: ["Tầng trệt, cạnh lối vào chính", "Tầng trên cùng", "Tầng 2"], answer: 0, explain: "on the ground floor, next to the main entrance." },
          { kind: "fill", prompt: "From the café you can see the old ___.", answers: ["harbour", "harbor"], explain: "a wonderful view of the old harbour." },
          { kind: "mcq", prompt: "Không được chụp ảnh ở đâu?", options: ["Triển lãm đóng tàu", "Phòng tranh tầng 2", "Quán cà phê"], answer: 1, explain: "except in the gallery of paintings on the second floor." },
          { kind: "fill", prompt: "Guided tours last about ___ minutes. (số)", answers: ["45", "forty-five", "forty five"], explain: "about forty-five minutes." },
        ],
      },
      {
        title: "Part 3 · Hai sinh viên bàn bài thuyết trình",
        intro: "Bạn nghe hai sinh viên, Anna và Ben, bàn về bài thuyết trình. Nghe tối đa 2 lần.",
        text:
          "Anna: So, Ben, have you decided on a topic for our presentation? Ben: I was thinking about electric scooters in cities. " +
          "Anna: Hmm, I think that's been done quite a lot. What about the impact of delivery apps on small restaurants? Ben: Oh, that's more original. And there's plenty of data. " +
          "Anna: Exactly. I can interview a few restaurant owners near campus. Ben: Great, then I'll handle the survey of customers. " +
          "Anna: One concern, though. Our tutor said last time our slides had too much text. Ben: Right, so this time we'll use more charts and keep it to five words per line. " +
          "Anna: And we should rehearse at least twice. How about Thursday afternoon? Ben: I've got a lab then. Friday morning works better for me. Anna: Friday it is.",
        questions: [
          { kind: "mcq", prompt: "Vì sao Anna không chọn đề xe scooter điện?", options: ["Thiếu dữ liệu", "Đề đã bị làm nhiều", "Quá khó"], answer: 1, explain: "that's been done quite a lot." },
          { kind: "mcq", prompt: "Chủ đề cuối cùng là gì?", options: ["Xe scooter điện", "Ảnh hưởng của app giao đồ ăn tới nhà hàng nhỏ", "Thói quen ăn uống của sinh viên"], answer: 1, explain: "the impact of delivery apps on small restaurants." },
          { kind: "mcq", prompt: "Ben sẽ làm gì?", options: ["Phỏng vấn chủ nhà hàng", "Khảo sát khách hàng", "Làm slide"], answer: 1, explain: "I'll handle the survey of customers." },
          { kind: "mcq", prompt: "Lần trước giảng viên nhận xét gì?", options: ["Slide quá nhiều chữ", "Nói quá nhanh", "Thiếu dữ liệu"], answer: 0, explain: "our slides had too much text." },
          { kind: "fill", prompt: "They will rehearse on ___ morning.", answers: ["Friday"], explain: "Friday it is." },
        ],
      },
    ],
    reading: [
      {
        title: "Passage 1 · Vì sao ta trì hoãn",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "A. Procrastination is often described as a problem of time management. Yet psychologists increasingly argue that it is, in fact, a problem of emotion management. People delay tasks not because they are lazy, but because the task triggers unpleasant feelings such as boredom, anxiety or self-doubt.\n\n" +
          "B. Putting the task off brings immediate relief, which is why the habit is so hard to break. Unfortunately, this relief is short-lived: the task remains, and the stress usually grows as the deadline approaches.\n\n" +
          "C. One widely recommended strategy is to make the first step extremely small. Rather than 'write the report', the goal becomes 'open the file and write one sentence'. Once people start, they often find the task less unpleasant than they had feared.\n\n" +
          "D. Self-compassion also appears to help. In one study, students who forgave themselves for procrastinating before a first exam procrastinated less before the next one. Harsh self-criticism, by contrast, seemed to make the problem worse.",
        questions: [
          { kind: "mcq", prompt: "Theo đoạn A, trì hoãn chủ yếu là vấn đề gì?", options: ["Quản lý thời gian", "Quản lý cảm xúc", "Lười biếng"], answer: 1, explain: "a problem of emotion management." },
          { kind: "mcq", prompt: "Tiêu đề phù hợp nhất cho đoạn B:", options: ["Why delay feels good but does not last", "How to plan a deadline", "The history of stress"], answer: 0, explain: "immediate relief... short-lived." },
          { kind: "fill", prompt: "A useful strategy is to make the first ___ very small.", answers: ["step"], explain: "make the first step extremely small." },
          { kind: "mcq", prompt: "'People usually find a task worse than expected once they start.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "less unpleasant than they had feared." },
          { kind: "mcq", prompt: "'The study in paragraph D involved office workers.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "Nghiên cứu là về students, không phải nhân viên văn phòng." },
          { kind: "mcq", prompt: "Theo đoạn D, tự chỉ trích gay gắt:", options: ["Giúp bớt trì hoãn", "Có vẻ làm tình hình tệ hơn", "Không ảnh hưởng"], answer: 1, explain: "seemed to make the problem worse." },
        ],
      },
      {
        title: "Passage 2 · Nông nghiệp thẳng đứng",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "Vertical farms grow crops indoors on stacked shelves, using LED lights instead of sunlight and recycling almost all of their water. Supporters claim they can produce food close to where people live, cutting transport costs and protecting crops from extreme weather.\n\n" +
          "The technology has attracted billions of dollars of investment over the past decade. However, several high-profile companies have gone bankrupt since 2022. The main reason is energy: lighting and climate control are expensive, and when electricity prices rose sharply, many farms could no longer make a profit.\n\n" +
          "For now, vertical farms are mainly used for leafy greens and herbs, which grow quickly and sell at a high price. Staple crops such as rice and wheat need far more space and light, so experts believe they are unlikely to be grown this way on a large scale in the near future.",
        questions: [
          { kind: "fill", prompt: "Vertical farms use LED ___ instead of sunlight.", answers: ["lights"], explain: "using LED lights." },
          { kind: "mcq", prompt: "Lý do chính khiến nhiều công ty phá sản:", options: ["Thiếu nước", "Chi phí năng lượng", "Sâu bệnh"], answer: 1, explain: "The main reason is energy." },
          { kind: "mcq", prompt: "'Vertical farms recycle almost all of their water.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "recycling almost all of their water." },
          { kind: "mcq", prompt: "'Vertical farms are cheaper to run than traditional farms.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Bài không so sánh chi phí với nông trại truyền thống." },
          { kind: "mcq", prompt: "Hiện nay nông trại thẳng đứng chủ yếu trồng:", options: ["Lúa và lúa mì", "Rau lá và rau thơm", "Cây ăn quả"], answer: 1, explain: "leafy greens and herbs." },
          { kind: "mcq", prompt: "Chuyên gia nghĩ gì về trồng lúa theo cách này?", options: ["Sắp phổ biến", "Khó thành quy mô lớn trong tương lai gần", "Đã thành công"], answer: 1, explain: "unlikely... on a large scale in the near future." },
        ],
      },
    ],
    writing: {
      task: "In many countries, more and more people are choosing to live alone. What are the reasons for this trend? Is it a positive or negative development?",
      minWords: 250, minutes: 30,
    },
    speaking: [
      { part: 1, q: "Do you prefer to work alone or in a team? Why?" },
      { part: 2, q: "Describe a piece of technology that you find very useful.", cue: ["what it is", "when you started using it", "how you use it", "and explain why it is so useful to you"] },
      { part: 3, q: "Some people say technology makes us less social. To what extent do you agree?" },
    ],
  },
  ...MORE_MOCKS,
];

export const mockById = (id: string) => MOCK_TESTS.find((m) => m.id === id);
