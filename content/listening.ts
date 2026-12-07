import type { ReadingQ, ReadingSection } from "./reading.ts";

// Luyện Nghe theo chặng: hội thoại và bài nói kiểu IELTS (Section 1-4), audio thật tạo bằng Kokoro TTS.
// Lời thoại dạng "Tên: ..." để mỗi người nói một giọng (lib/client/voice.ts splitTurns).
export type ListeningTrack = {
  id: string;
  stage: number;
  title: string;
  titleVi: string;
  section: string; // "Section 1" ... hoặc mô tả ngắn
  intro: string;
  minutes: number;
  text: string;
  sections: ReadingSection[];
};

const fill = (prompt: string, answers: string[], explain: string): ReadingQ => ({ kind: "fill", prompt, answers, explain });
const mcq = (prompt: string, options: string[], answer: number, explain: string): ReadingQ => ({ kind: "mcq", prompt, options, answer, explain });

export const LISTENING: ListeningTrack[] = [
  // ---------- Chặng 0 ----------
  {
    id: "l0-reception", stage: 0, title: "At reception", titleVi: "Ở quầy lễ tân", section: "Hội thoại ngắn", minutes: 4,
    intro: "Một khách đến văn phòng gặp lễ tân. Nghe và chọn đáp án.",
    text: "Mai: Good morning. Can I help you? Tom: Hi. My name is Tom Baker. I have a meeting with Mr Long at ten. Mai: OK. Please sit down. Would you like a coffee? Tom: Just water, please. Mai: Here you are. Mr Long's office is on the fourth floor. Tom: Thank you. Is the lift over there? Mai: Yes, on the left.",
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("What time is the meeting?", ["9:00", "10:00", "11:00"], 1, "\"I have a meeting with Mr Long at ten.\""),
        mcq("What does Tom want to drink?", ["Coffee", "Tea", "Water"], 2, "\"Just water, please.\""),
        mcq("Which floor is Mr Long's office on?", ["Second", "Third", "Fourth"], 2, "\"on the fourth floor\"."),
      ] },
      { type: "form", instruction: "Điền MỘT từ.", questions: [
        fill("Visitor's surname: ___", ["Baker"], "\"My name is Tom Baker.\""),
        fill("The lift is on the ___.", ["left"], "\"Yes, on the left.\""),
      ] },
    ],
  },
  // ---------- Chặng 1 ----------
  {
    id: "l1-order", stage: 1, title: "Ordering lunch", titleVi: "Đặt cơm trưa cho nhóm", section: "Hội thoại", minutes: 5,
    intro: "Hai đồng nghiệp đặt cơm trưa cho cả nhóm. Nghe và điền thông tin.",
    text: "Linh: Hi Dan, I'm ordering lunch for the team. What would you like? Dan: What do they have today? Linh: Chicken rice, beef noodles and a vegetable salad. Dan: I'll have the beef noodles, please. How much is it? Linh: It's forty-five thousand dong. Dan: OK. And can I get an iced tea too? Linh: Sure, that's ten thousand more. So fifty-five thousand in total. Dan: Great. When will it arrive? Linh: At about twelve fifteen. They'll bring it to the meeting room on the third floor.",
    sections: [
      { type: "form", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        fill("Dan's main dish: beef ___", ["noodles"], "\"I'll have the beef noodles, please.\""),
        fill("Drink: iced ___", ["tea"], "\"can I get an iced tea too?\""),
        fill("Total price: ___ thousand dong", ["55", "fifty-five", "fifty five"], "\"So fifty-five thousand in total.\""),
        fill("Delivery place: meeting room, ___ floor", ["third", "3rd"], "\"the meeting room on the third floor\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("When will lunch arrive?", ["12:00", "12:15", "12:50"], 1, "\"At about twelve fifteen.\""),
      ] },
    ],
  },
  // ---------- Chặng 2 ----------
  {
    id: "l2-gym", stage: 2, title: "Joining a yoga class", titleVi: "Đăng ký lớp yoga", section: "Kiểu Section 1", minutes: 6,
    intro: "Một người gọi điện đăng ký lớp yoga. Nghe và điền vào phiếu.",
    text: "Kate: Good afternoon, Green Leaf Yoga. How can I help? Hung: Hi, I'd like to join a beginners' class. Kate: Of course. Can I take your name? Hung: Hung Pham. That's P H A M. Kate: Thanks. We have beginners' classes on Tuesday and Thursday evenings at seven, or Saturday mornings at eight. Hung: Thursday evening is best for me. Kate: Fine. A month costs six hundred thousand dong, or you can pay for each class, which is eighty thousand. Hung: I'll pay monthly. Do I need to bring anything? Kate: Just a towel and a bottle of water. We provide the mats. Hung: Great. And what's the address? Kate: We're at 25 Hai Ba Trung Street, above the bookshop.",
    sections: [
      { type: "form", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        fill("Surname: ___", ["Pham"], "Đánh vần: P H A M."),
        fill("Class day: ___ evening", ["Thursday"], "\"Thursday evening is best for me.\""),
        fill("Monthly fee: ___ thousand dong", ["600", "six hundred"], "\"A month costs six hundred thousand dong\"."),
        fill("Bring: a towel and a bottle of ___", ["water"], "\"Just a towel and a bottle of water.\""),
        fill("Address: 25 Hai Ba Trung Street, above the ___", ["bookshop"], "\"above the bookshop\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("What does the centre provide?", ["Towels", "Mats", "Water"], 1, "\"We provide the mats.\" Bẫy: towel và water là khách tự mang."),
      ] },
    ],
  },
  {
    id: "l2-trip", stage: 2, title: "Planning a team trip", titleVi: "Lên kế hoạch đi chơi công ty", section: "Hội thoại", minutes: 6,
    intro: "Hai đồng nghiệp bàn chuyến đi chơi của công ty. Chú ý: họ đổi ý giữa chừng.",
    text: "Nam: So, where should we go for the team trip this year? Hoa: Last year we went to the beach in Vung Tau. How about the mountains this time, maybe Da Lat? Nam: Da Lat is nice, but it's a long journey. What about Ninh Binh? It's only two hours by bus. Hoa: Good idea. Let's go in May. Nam: May is very hot. April would be better. Hoa: OK, the second weekend of April then. How many people are coming? Nam: Twenty-two have said yes so far. Hoa: And the budget is one and a half million per person? Nam: No, it went up. It's two million now. Hoa: Great. I'll book the hotel, and you can book the bus.",
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("Where did the team go last year?", ["Da Lat", "Vung Tau", "Ninh Binh"], 1, "\"Last year we went to the beach in Vung Tau.\""),
        mcq("Where will they go this year?", ["Da Lat", "Vung Tau", "Ninh Binh"], 2, "Da Lat bị loại vì xa; họ chọn \"Ninh Binh... Good idea\"."),
        mcq("When will they go?", ["In May", "In April", "In June"], 1, "Hoa nói May nhưng Nam sửa: \"April would be better.\" Bẫy đổi ý."),
        mcq("Who will book the bus?", ["Nam", "Hoa", "The manager"], 0, "Hoa: \"I'll book the hotel, and you can book the bus.\" (you = Nam)"),
      ] },
      { type: "form", instruction: "Điền số.", questions: [
        fill("Number of people so far: ___", ["22", "twenty-two", "twenty two"], "\"Twenty-two have said yes\"."),
        fill("Budget per person: ___ million dong", ["2", "two"], "Ban đầu 1,5 triệu nhưng \"It's two million now.\""),
      ] },
    ],
  },
  // ---------- Chặng 3 ----------
  {
    id: "l3-flat", stage: 3, title: "Renting an apartment", titleVi: "Thuê căn hộ", section: "Kiểu Section 1", minutes: 7,
    intro: "Một người gọi cho môi giới để hỏi thuê căn hộ. Nghe và điền vào ghi chú.",
    text: "Agent: Sunrise Homes, Peter speaking. Lan: Hello, I'm calling about the two-bedroom apartment in Tay Ho that I saw on your website. Agent: Ah yes, it's still available. Lan: Great. How much is the rent? Agent: It's twelve million a month, and that includes internet but not electricity. Lan: I see. Is it furnished? Agent: Partly. There's a sofa, beds and a washing machine, but no dining table. Lan: And how long is the contract? Agent: The minimum is one year, and we ask for a deposit of two months' rent. Lan: Is there parking? Agent: Yes, there's free parking for motorbikes in the basement, but cars have to pay. Lan: Could I see it this weekend? Agent: Saturday afternoon is fine. Shall we say three o'clock? Lan: Perfect.",
    sections: [
      { type: "form", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        fill("Number of bedrooms: ___", ["2", "two"], "\"the two-bedroom apartment\"."),
        fill("Rent: ___ million dong per month", ["12", "twelve"], "\"It's twelve million a month\"."),
        fill("Rent includes: ___", ["internet", "the internet"], "\"that includes internet but not electricity\"."),
        fill("Missing furniture: dining ___", ["table"], "\"but no dining table\"."),
        fill("Deposit: ___ months' rent", ["2", "two"], "\"a deposit of two months' rent\"."),
        fill("Viewing: Saturday at ___ o'clock", ["3", "three"], "\"Shall we say three o'clock?\""),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("Who can park for free?", ["Everyone", "Motorbike owners", "Car owners"], 1, "\"free parking for motorbikes... but cars have to pay\"."),
      ] },
    ],
  },
  {
    id: "l3-meeting", stage: 3, title: "A project update", titleVi: "Họp cập nhật dự án", section: "Họp nhóm", minutes: 7,
    intro: "Ba người họp cập nhật dự án ra mắt ứng dụng. Nối mỗi việc với người phụ trách.",
    text: "Ha: OK, let's start. The app launch is on the fifteenth of June. Minh, how is the design going? Minh: Almost finished. I'll send the final screens to the developers on Friday. Ha: Good. Sarah, what about testing? Sarah: We found some bugs in the payment page, so I'd like another week for testing. Ha: That's fine, but no more than a week. Now, who's writing the press release? Minh: I thought Sarah was doing it. Sarah: I can't, I'm too busy with testing. Ha: All right, I'll write it myself. And Minh, could you prepare the social media posts? Minh: Sure. Ha: Great. Let's meet again next Tuesday.",
    sections: [
      { type: "matching", instruction: "Ai sẽ làm việc nào? Chọn A, B hoặc C. (A Ha, B Minh, C Sarah)", questions: [
        mcq("send the final design", ["A", "B", "C"], 1, "Minh: \"I'll send the final screens to the developers on Friday.\""),
        mcq("continue testing", ["A", "B", "C"], 2, "Sarah: \"I'd like another week for testing.\""),
        mcq("write the press release", ["A", "B", "C"], 0, "Sarah bận nên Ha: \"I'll write it myself.\""),
        mcq("prepare social media posts", ["A", "B", "C"], 1, "Ha: \"Minh, could you prepare the social media posts? Minh: Sure.\""),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("Why does Sarah need more time?", ["The designs are late", "There are bugs in the payment page", "She is on holiday"], 1, "\"We found some bugs in the payment page\"."),
        mcq("When is the next meeting?", ["Friday", "Next Tuesday", "15 June"], 1, "\"Let's meet again next Tuesday.\""),
      ] },
    ],
  },
  // ---------- Chặng 4 ----------
  {
    id: "l4-museum", stage: 4, title: "A museum tour", titleVi: "Giới thiệu bảo tàng", section: "Kiểu Section 2", minutes: 8,
    intro: "Hướng dẫn viên giới thiệu một bảo tàng khoa học. Nghe và trả lời.",
    text: "Welcome to the City Science Museum. Before you start, here's some practical information. The museum is open from nine to six every day except Monday. Entry is free for children under twelve, and adults pay fifty thousand dong. On the ground floor you'll find the shop and the café. The café is a good place to meet if you lose your group. The first floor is about space, and the most popular exhibit there is a real rocket engine. The second floor focuses on the human body. Please note that the second floor is closed this morning for cleaning, but it will open again at two. Finally, there's a free science show in the main hall at eleven thirty, which lasts about forty minutes. Photos are allowed everywhere, but please don't use flash in the space gallery.",
    sections: [
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        fill("The museum is closed on ___.", ["Monday", "Mondays"], "\"every day except Monday\"."),
        fill("Adult ticket: ___ thousand dong", ["50", "fifty"], "\"adults pay fifty thousand dong\"."),
        fill("If you lose your group, meet at the ___.", ["café", "cafe", "the café", "the cafe"], "\"The café is a good place to meet if you lose your group.\""),
        fill("The science show lasts about ___ minutes.", ["40", "forty"], "\"lasts about forty minutes\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("What is the most popular exhibit on the first floor?", ["A model of the moon", "A rocket engine", "A human skeleton", "A telescope"], 1, "\"the most popular exhibit there is a real rocket engine\"."),
        mcq("When will the second floor open today?", ["9:00", "11:30", "2:00", "6:00"], 2, "\"it will open again at two\"."),
        mcq("What are visitors NOT allowed to do in the space gallery?", ["Take photos", "Use flash", "Eat", "Touch exhibits"], 1, "\"please don't use flash in the space gallery\"."),
      ] },
    ],
  },
  {
    id: "l4-volunteer", stage: 4, title: "Volunteering at a festival", titleVi: "Làm tình nguyện viên lễ hội", section: "Kiểu Section 2", minutes: 8,
    intro: "Người điều phối nói chuyện với tình nguyện viên trước lễ hội âm nhạc. Nối mỗi khu vực với công việc.",
    text: "Thanks for coming, everyone. Let me explain the jobs for this weekend. If you're working at the main gate, your job is to check tickets, not to sell them. Ticket sales are handled by staff at the box office. Those of you at the information tent will mainly give directions and help find lost children, so please learn the map well. In the food area, volunteers won't cook. You'll be collecting rubbish and making sure people separate plastic from food waste. At the first aid tent, you'll support the nurses, mostly by handing out water and sun cream; only the nurses treat injuries. Your shifts are six hours long and you'll get a free meal and a festival T-shirt. Please arrive thirty minutes before your shift starts.",
    sections: [
      { type: "matching", instruction: "Mỗi khu vực, tình nguyện viên làm gì? Chọn A–E. (A check tickets, B give directions, C collect rubbish, D hand out water, E sell tickets)", questions: [
        mcq("Main gate", ["A", "B", "C", "D", "E"], 0, "\"your job is to check tickets, not to sell them\". E là bẫy."),
        mcq("Information tent", ["A", "B", "C", "D", "E"], 1, "\"give directions and help find lost children\"."),
        mcq("Food area", ["A", "B", "C", "D", "E"], 2, "\"volunteers won't cook. You'll be collecting rubbish\"."),
        mcq("First aid tent", ["A", "B", "C", "D", "E"], 3, "\"handing out water and sun cream\"."),
      ] },
      { type: "completion", instruction: "Điền MỘT từ và/hoặc một số.", questions: [
        fill("Each shift is ___ hours long.", ["6", "six"], "\"Your shifts are six hours long\"."),
        fill("Arrive ___ minutes before your shift.", ["30", "thirty"], "\"arrive thirty minutes before your shift starts\"."),
      ] },
    ],
  },
  // ---------- Chặng 5 ----------
  {
    id: "l5-seminar", stage: 5, title: "Choosing a research topic", titleVi: "Chọn đề tài nghiên cứu", section: "Kiểu Section 3", minutes: 9,
    intro: "Hai sinh viên và giảng viên bàn đề tài nghiên cứu. Chú ý ý kiến của từng người.",
    text: "Tutor: So, have you two decided on a topic for your research project? Anna: We're thinking about how students use their phones in lectures. Ben: Yes, but I'm worried it's been done many times already. Tutor: That's a fair point. What angle would make it original? Anna: Maybe we could compare students in different faculties, say engineering and history. Ben: I like that. We could also look at whether phone use affects exam results. Tutor: Be careful there. Getting access to students' grades raises privacy issues, and the ethics committee might take months to approve it. Anna: Then let's stick to a survey and some observation in lectures. Tutor: Good. How many students will you survey? Ben: At least two hundred, I think. Tutor: That's realistic. Remember, the first draft is due on the twentieth of March.",
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("What is Ben's concern about the topic?", ["It is too difficult", "It is not original", "It takes too long", "It is too expensive"], 1, "\"I'm worried it's been done many times already\"."),
        mcq("How will they make the project original?", ["By comparing different faculties", "By interviewing lecturers", "By studying schools abroad", "By using a new app"], 0, "\"compare students in different faculties\"."),
        mcq("Why does the tutor advise against using exam results?", ["They are not reliable", "Privacy and ethics approval", "Students may refuse", "It is too much data"], 1, "\"raises privacy issues, and the ethics committee might take months\"."),
        mcq("What research methods will they use?", ["Interviews and grades", "A survey and observation", "Experiments only", "Online data"], 1, "\"let's stick to a survey and some observation\"."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        fill("Number of students to survey: at least ___", ["200", "two hundred"], "\"At least two hundred\"."),
        fill("First draft due: 20th of ___", ["March"], "\"the twentieth of March\"."),
      ] },
    ],
  },
  {
    id: "l5-lecture", stage: 5, title: "Urban beekeeping", titleVi: "Nuôi ong trong thành phố", section: "Kiểu Section 4", minutes: 9,
    intro: "Một bài giảng ngắn. Nghe và điền vào ghi chú (KHÔNG QUÁ HAI từ).",
    text: "Today I'd like to talk about urban beekeeping, which has grown rapidly in cities such as London and Paris. Why keep bees in cities? Surprisingly, urban bees are often healthier than rural ones. This is mainly because cities have a wide variety of flowers in parks and gardens, while the countryside is dominated by single crops and treated with pesticides. However, there are concerns. Some scientists argue that too many honeybee hives may harm wild bees, because they compete for the same food. In London, the number of hives doubled in less than ten years, and researchers now recommend that cities plant more flowers before adding new hives. Another issue is training. New beekeepers often underestimate how much time the hobby requires, especially in summer, when hives must be checked every week. Finally, urban honey is popular with consumers, who see it as local and natural, and it can sell for twice the price of supermarket honey.",
    sections: [
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ.", questions: [
        fill("Urban bees are often healthier because cities have a wide ___ of flowers.", ["variety"], "\"a wide variety of flowers\"."),
        fill("The countryside is dominated by single ___.", ["crops"], "\"dominated by single crops\"."),
        fill("Too many honeybee hives may harm ___ bees.", ["wild"], "\"may harm wild bees\"."),
        fill("Researchers recommend planting more ___ before adding hives.", ["flowers"], "\"plant more flowers before adding new hives\"."),
        fill("In summer, hives must be checked every ___.", ["week"], "\"checked every week\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("In London, the number of hives", ["fell by half", "doubled in under ten years", "stayed the same", "tripled in five years"], 1, "\"the number of hives doubled in less than ten years\"."),
        mcq("Urban honey can sell for", ["the same price as supermarket honey", "half the price", "twice the price", "ten times the price"], 2, "\"twice the price of supermarket honey\"."),
      ] },
    ],
  },
  // ---------- Chặng 6 ----------
  {
    id: "l6-discussion", stage: 6, title: "Evaluating a work placement", titleVi: "Đánh giá kỳ thực tập", section: "Kiểu Section 3", minutes: 10,
    intro: "Hai sinh viên bàn về kỳ thực tập của họ. Chú ý ai có ý kiến gì.",
    text: "Jack: How did your placement at the engineering firm go, Mia? Mia: Better than I expected, actually. I was worried I'd just be making coffee, but they gave me a real project from the first week. Jack: Lucky you. At the bank I spent most of the first month shadowing other people. Mia: Was that useful, though? Jack: In hindsight, yes. I didn't enjoy it at the time, but I learned how decisions are actually made. Mia: The thing I found hardest was writing reports. At university we write essays, but my manager wanted everything in short bullet points. Jack: Same for me. And presenting to senior staff was terrifying. Mia: Really? I found that quite easy, because I'd done so many seminar presentations. Jack: I think the university should run a workshop on business writing before placements start. Mia: Definitely. Although I'd say networking matters more. Half the people I met offered to write me a reference.",
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("What surprised Mia about her placement?", ["She only made coffee", "She was given a real project early", "She worked in a bank", "She had no manager"], 1, "\"they gave me a real project from the first week\"."),
        mcq("How does Jack now feel about shadowing?", ["It was a waste of time", "It was useful, though not enjoyable", "It was the best part", "He still does not understand it"], 1, "\"In hindsight, yes. I didn't enjoy it at the time, but I learned...\""),
        mcq("What did both students find difficult?", ["Writing in a business style", "Working long hours", "Using software", "Meeting deadlines"], 0, "Mia: báo cáo dạng bullet points; Jack: \"Same for me.\""),
      ] },
      { type: "matching", instruction: "Ai có ý kiến này? A Mia, B Jack, C cả hai.", questions: [
        mcq("Presenting to senior staff was frightening.", ["A", "B", "C"], 1, "Jack: \"presenting to senior staff was terrifying\"; Mia thấy dễ."),
        mcq("The university should offer a business writing workshop.", ["A", "B", "C"], 2, "Jack đề xuất, Mia: \"Definitely.\""),
        mcq("Networking is the most valuable part of a placement.", ["A", "B", "C"], 0, "Mia: \"I'd say networking matters more.\""),
      ] },
      { type: "completion", instruction: "Điền MỘT từ.", questions: [
        fill("Mia's manager wanted reports in short bullet ___.", ["points"], "\"short bullet points\"."),
      ] },
    ],
  },
  {
    id: "l6-lecture", stage: 6, title: "The history of the shipping container", titleVi: "Lịch sử container", section: "Kiểu Section 4", minutes: 10,
    intro: "Bài giảng về container vận tải. Nghe và điền vào ghi chú (KHÔNG QUÁ HAI từ và/hoặc một số).",
    text: "Few inventions have changed the world economy as much as the shipping container, yet it is rarely discussed. Before the nineteen fifties, goods were loaded onto ships piece by piece, in sacks, barrels and boxes of every size. This process, known as break-bulk shipping, was slow and expensive, and theft from ports was common. A ship could spend a week in port being loaded and unloaded. The breakthrough came in nineteen fifty-six, when an American trucking businessman, Malcolm McLean, sent fifty-eight metal boxes on a converted oil tanker from New Jersey to Texas. His key insight was that the box itself should move from truck to ship to train without being opened. The real turning point, however, was standardisation. In the late nineteen sixties, international agreements fixed the sizes of containers, so that any crane in any port could handle them. As a result, the cost of loading fell by more than ninety per cent. One consequence was that manufacturing could move far from consumers, which helped make globalisation possible. Ports also changed: older city-centre docks were abandoned and replaced by huge terminals outside cities, with far fewer workers.",
    sections: [
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        fill("Older method: ___ shipping", ["break-bulk", "break bulk"], "\"known as break-bulk shipping\"."),
        fill("A common problem in ports was ___.", ["theft"], "\"theft from ports was common\"."),
        fill("McLean's first shipment used ___ metal boxes.", ["58", "fifty-eight", "fifty eight"], "\"fifty-eight metal boxes\"."),
        fill("The real turning point was ___.", ["standardisation", "standardization"], "\"The real turning point, however, was standardisation.\""),
        fill("Loading costs fell by more than ___ per cent.", ["90", "ninety"], "\"fell by more than ninety per cent\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("What was McLean's main idea?", ["Building bigger ships", "Moving the box between transport types without opening it", "Using oil tankers", "Hiring more port workers"], 1, "\"the box itself should move from truck to ship to train without being opened\"."),
        mcq("What happened to ports?", ["City-centre docks grew", "New terminals were built outside cities", "They employed more workers", "They became museums"], 1, "\"replaced by huge terminals outside cities, with far fewer workers\"."),
      ] },
    ],
  },
  // ---------- Chặng 7 ----------
  {
    id: "l7-lecture", stage: 7, title: "Why we procrastinate", titleVi: "Vì sao ta trì hoãn", section: "Kiểu Section 4", minutes: 10,
    intro: "Bài giảng tâm lý học. Nghe một lần như thi thật rồi điền (KHÔNG QUÁ HAI từ).",
    text: "Procrastination is often dismissed as a problem of laziness or poor time management, but research over the past two decades suggests that it is primarily a problem of emotion regulation. When we face a task that makes us feel anxious, bored or insecure, putting it off provides immediate relief. The cost, of course, is borne by what psychologists sometimes call our future self. Interestingly, brain-imaging studies indicate that when people think about their future selves, the pattern of activity resembles that seen when they think about strangers. In other words, we may delay unpleasant work partly because, at some level, we feel it will be someone else's problem. This has practical implications. Simply making a schedule rarely works, because it addresses time rather than feelings. More effective strategies target the emotion directly. One is to reduce the task to a first step so small that it provokes no resistance, such as opening the document and writing a single sentence. Another is self-compassion. A study of university students found that those who forgave themselves for procrastinating before one exam procrastinated less before the next, presumably because they carried less guilt into the task. Finally, the environment matters: removing distractions is more reliable than relying on willpower to resist them.",
    sections: [
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ.", questions: [
        fill("Procrastination is mainly a problem of emotion ___.", ["regulation"], "\"primarily a problem of emotion regulation\"."),
        fill("Putting off a task gives immediate ___.", ["relief"], "\"provides immediate relief\"."),
        fill("Thinking about our future self looks like thinking about ___.", ["strangers"], "\"resembles that seen when they think about strangers\"."),
        fill("Schedules address time rather than ___.", ["feelings"], "\"it addresses time rather than feelings\"."),
        fill("Students who forgave themselves carried less ___ into the next task.", ["guilt"], "\"they carried less guilt into the task\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("The speaker suggests that a good first step should be", ["carefully planned", "extremely small", "done with a partner", "done in the morning"], 1, "\"a first step so small that it provokes no resistance\"."),
        mcq("According to the speaker, it is more reliable to", ["use willpower", "remove distractions", "work longer hours", "set strict deadlines"], 1, "\"removing distractions is more reliable than relying on willpower\"."),
      ] },
    ],
  },
  {
    id: "l7-debate", stage: 7, title: "Should museums return artefacts?", titleVi: "Bảo tàng có nên trả lại cổ vật?", section: "Kiểu Section 3", minutes: 10,
    intro: "Hai nghiên cứu sinh tranh luận với giáo sư. Nắm quan điểm, không chỉ chi tiết.",
    text: "Professor: Let's turn to the question of returning artefacts. Leo, you've been reading about the Benin Bronzes. Leo: Yes. Many were taken by British soldiers in eighteen ninety-seven, and I think the case for returning them is overwhelming. They were acquired by force, and Nigeria has a new museum ready to receive them. Grace: I agree in that particular case, but I'm uneasy about a general rule. Many objects were bought legally at the time, and if every museum had to return everything, people in most countries would never see art from other cultures. Professor: So you'd judge each case individually? Grace: Exactly. How an object was acquired should matter more than where it's displayed today. Leo: But 'legally' is a tricky word. Laws in the colonial period were written by the colonisers. Professor: That's an important point. What about long-term loans as a compromise? Grace: I think loans are a sensible middle path. Leo: I'm less convinced. Lending someone back their own property seems rather strange.",
    sections: [
      { type: "matching", instruction: "Ai có quan điểm này? A Leo, B Grace, C cả hai.", questions: [
        mcq("The Benin Bronzes should be returned.", ["A", "B", "C"], 2, "Leo ủng hộ; Grace: \"I agree in that particular case\"."),
        mcq("Objects bought 'legally' in the colonial period may still be problematic.", ["A", "B", "C"], 0, "Leo: \"'legally' is a tricky word. Laws in the colonial period were written by the colonisers.\""),
        mcq("Long-term loans are a reasonable compromise.", ["A", "B", "C"], 1, "Grace: \"loans are a sensible middle path\"; Leo: \"I'm less convinced\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        mcq("Grace believes the most important factor is", ["where the object is now", "how the object was acquired", "how old the object is", "how valuable it is"], 1, "\"How an object was acquired should matter more than where it's displayed today.\""),
        mcq("Leo questions the word 'legally' because", ["the laws were made by colonisers", "the records are lost", "the laws have changed recently", "museums ignore the law"], 0, "\"Laws in the colonial period were written by the colonisers.\""),
      ] },
      { type: "completion", instruction: "Điền MỘT số.", questions: [
        fill("The Benin Bronzes were taken in ___.", ["1897"], "\"in eighteen ninety-seven\" = 1897."),
      ] },
    ],
  },
];

export const listeningById = (id: string) => LISTENING.find((t) => t.id === id);
export const listeningQuestions = (t: ListeningTrack) => t.sections.flatMap((s) => s.questions);
