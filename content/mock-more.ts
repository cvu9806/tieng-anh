import type { MockTest } from "./mock.ts";

// Giai đoạn 2: thêm đề thi thử 3 và 4.
export const MORE_MOCKS: MockTest[] = [
  {
    id: "mock-3",
    title: "Đề thi thử 3",
    minStage: 4,
    listening: [
      {
        title: "Part 1 · Đặt phòng cho hội thảo",
        intro: "Bạn nghe cuộc gọi giữa nhân viên khách sạn và một người đặt phòng họp. Nghe tối đa 2 lần.",
        text:
          "Sarah: Good afternoon, Riverside Hotel, Sarah speaking. " +
          "Minh: Hello, I'd like to book a meeting room for a training day. " +
          "Sarah: Of course. What date are you thinking of? " +
          "Minh: The fourteenth of March. Sorry, I mean the fifteenth. The fourteenth is a Sunday. " +
          "Sarah: The fifteenth of March, that's fine. How many people? " +
          "Minh: About thirty, maybe thirty-two. " +
          "Sarah: Then I'd recommend the Lotus Room. It holds forty people and has a projector. The price is two hundred and fifty dollars for the day, including coffee in the morning and afternoon. " +
          "Minh: Does that include lunch? " +
          "Sarah: Lunch is extra, it's twelve dollars per person. " +
          "Minh: OK, we'll need lunch as well. And could we have the room from eight thirty? " +
          "Sarah: The room is available from eight. Could I have a contact name? " +
          "Minh: Yes, it's Minh Pham. That's P H A M. " +
          "Sarah: Thank you. We'll send a confirmation by email today. Please note that we need the final number of guests by Wednesday the tenth.",
        questions: [
          { kind: "fill", prompt: "Date of training day: ___ March (số)", answers: ["15", "15th", "fifteenth"], explain: "Sorry, I mean the fifteenth." },
          { kind: "mcq", prompt: "Phòng được giới thiệu chứa tối đa bao nhiêu người?", options: ["30", "32", "40"], answer: 2, explain: "It holds forty people." },
          { kind: "fill", prompt: "Room name: the ___ Room", answers: ["Lotus"], explain: "the Lotus Room." },
          { kind: "mcq", prompt: "Giá thuê phòng một ngày đã gồm:", options: ["Bữa trưa", "Cà phê sáng và chiều", "Bữa tối"], answer: 1, explain: "including coffee in the morning and afternoon." },
          { kind: "fill", prompt: "Lunch: $___ per person (số)", answers: ["12", "twelve"], explain: "twelve dollars per person." },
          { kind: "fill", prompt: "Contact surname: ___", answers: ["Pham"], explain: "P H A M." },
          { kind: "mcq", prompt: "Cần báo số khách cuối cùng trước:", options: ["Thứ Hai ngày 14", "Thứ Tư ngày 10", "Hôm nay"], answer: 1, explain: "by Wednesday the tenth." },
        ],
      },
      {
        title: "Part 3 · Thảo luận bài tập nhóm",
        intro: "Hai sinh viên bàn về bài thuyết trình nhóm. Nghe tối đa 2 lần.",
        text:
          "Tom: So, Lucy, have you decided on a topic for our presentation? " +
          "Lucy: I was thinking about food waste in supermarkets. There's lots of data, and it's a problem everyone can relate to. " +
          "Tom: Good idea. But I'm worried the topic is too broad. Maybe we should focus only on bread and vegetables, because those are thrown away most. " +
          "Lucy: That makes sense. For the research, I could interview the manager of the shop near campus. " +
          "Tom: Great. And I'll look at government reports. Actually, I found one from last year which says that about a third of all food is wasted. " +
          "Lucy: That's a useful figure. What about the format? Our tutor said we have fifteen minutes, including questions. " +
          "Tom: So maybe ten minutes of talking and five for questions. " +
          "Lucy: I'd rather have more time for discussion. The tutor gives extra marks for audience involvement. " +
          "Tom: Fair enough, let's say eight minutes of presentation then. Shall we meet again on Thursday to practise? " +
          "Lucy: Thursday's difficult for me. How about Friday morning in the library? " +
          "Tom: Friday works.",
        questions: [
          { kind: "mcq", prompt: "Tom lo lắng điều gì về chủ đề?", options: ["Quá ít dữ liệu", "Quá rộng", "Quá khó hiểu"], answer: 1, explain: "the topic is too broad." },
          { kind: "mcq", prompt: "Họ sẽ tập trung vào loại thực phẩm nào?", options: ["Thịt và sữa", "Bánh mì và rau", "Trái cây"], answer: 1, explain: "focus only on bread and vegetables." },
          { kind: "mcq", prompt: "Lucy sẽ nghiên cứu bằng cách nào?", options: ["Đọc báo cáo chính phủ", "Phỏng vấn quản lý cửa hàng", "Khảo sát sinh viên"], answer: 1, explain: "interview the manager of the shop near campus." },
          { kind: "fill", prompt: "About a ___ of all food is wasted. (ONE WORD)", answers: ["third"], explain: "about a third." },
          { kind: "mcq", prompt: "Cuối cùng phần trình bày dài bao nhiêu phút?", options: ["8", "10", "15"], answer: 0, explain: "let's say eight minutes of presentation." },
          { kind: "mcq", prompt: "Họ hẹn tập lại khi nào?", options: ["Thứ Năm", "Sáng thứ Sáu", "Chiều thứ Sáu"], answer: 1, explain: "Friday morning in the library." },
        ],
      },
    ],
    reading: [
      {
        title: "Passage 1 · Xe đạp công cộng",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "A. The first public bike-sharing scheme appeared in Amsterdam in 1965. Fifty white bicycles were left unlocked around the city for anyone to use. Within weeks, most had been stolen or thrown into canals, and the project was abandoned.\n\n" +
          "B. Modern schemes are very different. Bicycles are locked to docking stations and released by a smartphone app or a card, so every journey can be tracked. Paris launched one of the largest systems in 2007, with around 20,000 bikes, and other major cities soon followed.\n\n" +
          "C. More recently, 'dockless' bikes, which can be left anywhere and unlocked with a QR code, spread rapidly across Asia. However, companies often flooded streets with far more bikes than were needed. In several cities, huge piles of unused bicycles appeared on pavements, and local authorities introduced strict limits on numbers.\n\n" +
          "D. Researchers agree that bike sharing works best as part of a wider transport network. Schemes are most popular where stations are close to metro and bus stops, and where cities have built safe, separate cycle lanes. Without such lanes, many people simply feel that cycling in traffic is too dangerous.",
        questions: [
          { kind: "mcq", prompt: "Kế hoạch đầu tiên ở Amsterdam thất bại vì:", options: ["Quá đắt", "Phần lớn xe bị lấy cắp hoặc vứt xuống kênh", "Không ai dùng"], answer: 1, explain: "most had been stolen or thrown into canals." },
          { kind: "fill", prompt: "Paris launched its system in ___. (năm)", answers: ["2007"], explain: "Paris launched... in 2007." },
          { kind: "mcq", prompt: "Đoạn C chủ yếu nói về:", options: ["Lịch sử xe đạp", "Vấn đề quá nhiều xe đạp không trạm", "Lợi ích sức khỏe"], answer: 1, explain: "flooded streets with far more bikes than were needed." },
          { kind: "mcq", prompt: "'Modern schemes allow every journey to be tracked.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "so every journey can be tracked." },
          { kind: "mcq", prompt: "'Dockless bikes are cheaper to rent than docked bikes.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Bài không so sánh giá." },
          { kind: "mcq", prompt: "'Local authorities in some cities limited the number of bikes.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "introduced strict limits on numbers." },
          { kind: "fill", prompt: "Many people think cycling in traffic is too ___. (ONE WORD)", answers: ["dangerous"], explain: "too dangerous." },
        ],
      },
      {
        title: "Passage 2 · Ngủ và trí nhớ",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "For many years, scientists believed that sleep was simply a period of rest for the brain. It is now clear that sleep plays an active role in memory. During deep sleep, the brain appears to replay information learned during the day, moving it from short-term to long-term storage.\n\n" +
          "In one well-known experiment, two groups of students learned a list of word pairs in the evening. One group slept normally, while the other stayed awake all night. Three days later, after both groups had recovered, the students who had slept remembered around 20% more word pairs.\n\n" +
          "Professor Walker argues that pulling an all-nighter before an exam is therefore counterproductive. Dr Kim, however, questions whether laboratory results apply to real students, who often study under very different conditions. Both agree that short naps may help, although the ideal length is still debated.",
        questions: [
          { kind: "mcq", prompt: "Trước đây các nhà khoa học tin rằng giấc ngủ:", options: ["Giúp ghi nhớ chủ động", "Chỉ là thời gian não nghỉ", "Gây hại cho trí nhớ"], answer: 1, explain: "simply a period of rest for the brain." },
          { kind: "fill", prompt: "Students who slept remembered about ___% more word pairs. (số)", answers: ["20", "twenty"], explain: "around 20% more." },
          { kind: "mcq", prompt: "Nhóm không ngủ được kiểm tra khi nào?", options: ["Sáng hôm sau", "Ba ngày sau", "Một tuần sau"], answer: 1, explain: "Three days later." },
          { kind: "mcq", prompt: "Ai nghi ngờ kết quả phòng thí nghiệm áp dụng cho sinh viên thật?", options: ["Professor Walker", "Dr Kim", "Cả hai"], answer: 1, explain: "Dr Kim questions whether..." },
          { kind: "mcq", prompt: "'Experts agree on the best length for a nap.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "the ideal length is still debated." },
          { kind: "fill", prompt: "Walker says staying up all night before an exam is ___. (ONE WORD)", answers: ["counterproductive"], explain: "counterproductive = phản tác dụng." },
        ],
      },
    ],
    writing: {
      task: "In many cities, the number of cars on the roads is increasing rapidly. What problems does this cause, and what measures could be taken to solve them?",
      minWords: 250, minutes: 30,
    },
    speaking: [
      { part: 1, q: "How do you usually get to work or school?" },
      { part: 2, q: "Describe a teacher or trainer who helped you a lot.", cue: ["who this person is", "what he or she taught you", "how he or she taught", "and explain why this person was so helpful"] },
      { part: 3, q: "Do you think online learning will replace classroom teaching in the future? Why or why not?" },
    ],
  },
  {
    id: "mock-4",
    title: "Đề thi thử 4",
    minStage: 6,
    listening: [
      {
        title: "Part 2 · Giới thiệu dự án vườn cộng đồng",
        intro: "Bạn nghe một người phụ trách giới thiệu dự án cho tình nguyện viên mới. Nghe tối đa 2 lần.",
        text:
          "Good morning, everyone, and thank you for volunteering with the Greenway Community Garden. Let me give you a quick overview before we start. " +
          "The garden was set up six years ago on land that used to be a car park. At first, only a handful of families were involved, but today we have over one hundred and twenty members. " +
          "The garden is divided into three areas. Near the gate you'll find the children's section, where local primary schools grow vegetables. The middle area is for individual plots, and at the far end, next to the river, there's a small orchard with apple and pear trees. " +
          "As volunteers, your main job will be watering and composting. Please don't use the tap by the gate. It's connected to the mains and is expensive, so use the rainwater tanks behind the tool shed instead. " +
          "Tools are kept in the shed, and the code for the lock is four nine two seven. Please return everything clean. " +
          "Finally, our harvest festival takes place on the last Saturday of September. We sell produce to raise money, and last year we made just over eight hundred pounds, which paid for a new greenhouse.",
        questions: [
          { kind: "mcq", prompt: "Trước đây khu đất là gì?", options: ["Công viên", "Bãi đỗ xe", "Trường học"], answer: 1, explain: "used to be a car park." },
          { kind: "fill", prompt: "The garden now has over ___ members. (số)", answers: ["120", "one hundred and twenty"], explain: "over one hundred and twenty members." },
          { kind: "mcq", prompt: "Vườn cây ăn quả nằm ở đâu?", options: ["Gần cổng", "Khu giữa", "Cuối vườn, cạnh sông"], answer: 2, explain: "at the far end, next to the river." },
          { kind: "mcq", prompt: "Tình nguyện viên nên lấy nước ở đâu?", options: ["Vòi gần cổng", "Bể nước mưa sau nhà kho", "Dưới sông"], answer: 1, explain: "use the rainwater tanks behind the tool shed." },
          { kind: "fill", prompt: "Shed lock code: ___ (4 chữ số)", answers: ["4927"], explain: "four nine two seven." },
          { kind: "mcq", prompt: "Tiền lễ hội năm ngoái dùng để:", options: ["Mua dụng cụ", "Làm nhà kính mới", "Trồng thêm cây"], answer: 1, explain: "paid for a new greenhouse." },
        ],
      },
      {
        title: "Part 4 · Bài giảng về thành phố 15 phút",
        intro: "Bạn nghe một đoạn bài giảng về quy hoạch đô thị. Nghe tối đa 2 lần.",
        text:
          "Today's lecture looks at the idea of the fifteen-minute city, a concept that has become popular among urban planners. The basic principle is that residents should be able to reach most of their daily needs, such as shops, schools, clinics and parks, within a fifteen-minute walk or bike ride from home. " +
          "Supporters claim the model has three main benefits. The first is environmental: fewer car journeys mean lower emissions. The second concerns health, since people who walk more tend to be fitter. The third, and perhaps the most interesting, is social. When people spend more time in their own neighbourhood, they are more likely to know their neighbours, which reduces loneliness. " +
          "However, critics raise several concerns. One is cost. Redesigning existing cities requires major investment, and it is far easier to apply the idea to new districts than to old ones. Another concern is that property prices in well-designed neighbourhoods may rise, pushing out the very people the scheme was meant to help. " +
          "Paris is often cited as an example, but it is worth remembering that Paris was already very dense before the policy began. Whether the model can work in spread-out cities, where most people depend on cars, remains an open question.",
        questions: [
          { kind: "fill", prompt: "Daily needs should be within a fifteen-minute walk or bike ___. (ONE WORD)", answers: ["ride"], explain: "walk or bike ride." },
          { kind: "mcq", prompt: "Lợi ích mà người giảng thấy thú vị nhất:", options: ["Môi trường", "Sức khỏe", "Xã hội: bớt cô đơn"], answer: 2, explain: "The third, and perhaps the most interesting, is social." },
          { kind: "mcq", prompt: "Áp dụng mô hình này dễ hơn ở đâu?", options: ["Khu đô thị cũ", "Khu đô thị mới", "Nông thôn"], answer: 1, explain: "far easier to apply the idea to new districts." },
          { kind: "mcq", prompt: "Mối lo về giá nhà là:", options: ["Giá nhà giảm làm chủ nhà thiệt", "Giá nhà tăng đẩy người cần giúp ra khỏi khu", "Không ai mua nhà"], answer: 1, explain: "pushing out the very people the scheme was meant to help." },
          { kind: "mcq", prompt: "Vì sao không nên lấy Paris làm bằng chứng chắc chắn?", options: ["Paris đã rất đông đúc, dày đặc từ trước", "Paris bỏ chính sách", "Paris không có xe đạp"], answer: 0, explain: "Paris was already very dense before the policy began." },
          { kind: "fill", prompt: "Whether it works in spread-out cities remains an open ___. (ONE WORD)", answers: ["question"], explain: "remains an open question." },
        ],
      },
    ],
    reading: [
      {
        title: "Passage 1 · Kinh tế của sự chú ý",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "A. In 1971, the economist Herbert Simon observed that 'a wealth of information creates a poverty of attention'. His point was that when information becomes abundant, the scarce resource is no longer information itself but the human capacity to focus on it.\n\n" +
          "B. Half a century later, Simon's remark seems remarkably far-sighted. Many digital services are free to use because their real product is the user's attention, which is sold to advertisers. Features such as endless scrolling, autoplay and frequent notifications are designed to keep people engaged for as long as possible.\n\n" +
          "C. The consequences are disputed. Some psychologists argue that constant interruptions are reducing our ability to concentrate on long, demanding tasks. Others caution that the evidence is weaker than headlines suggest, pointing out that similar fears were expressed about television, and even about novels, in earlier centuries.\n\n" +
          "D. What is less controversial is that attention can be trained. Studies of students who switched off notifications during study sessions found modest but consistent improvements in test scores. The writer would argue that the most effective changes are often the simplest: putting the phone in another room appears to work better than relying on willpower alone.",
        questions: [
          { kind: "fill", prompt: "Simon made his observation in ___. (năm)", answers: ["1971"], explain: "In 1971." },
          { kind: "mcq", prompt: "Theo Simon, khi thông tin dồi dào thì thứ khan hiếm là:", options: ["Thông tin", "Khả năng tập trung của con người", "Tiền quảng cáo"], answer: 1, explain: "the human capacity to focus on it." },
          { kind: "mcq", prompt: "Tiêu đề phù hợp nhất cho đoạn B:", options: ["A prediction that came true", "The history of television", "Why advertising is illegal"], answer: 0, explain: "remarkably far-sighted: dự đoán đã thành sự thật." },
          { kind: "mcq", prompt: "'All psychologists agree that interruptions damage concentration.'", options: ["YES", "NO", "NOT GIVEN"], answer: 1, explain: "Some argue... Others caution: không phải tất cả đồng ý." },
          { kind: "mcq", prompt: "'Similar worries existed about novels in the past.'", options: ["YES", "NO", "NOT GIVEN"], answer: 0, explain: "even about novels, in earlier centuries." },
          { kind: "mcq", prompt: "Theo tác giả, cách hiệu quả nhất là:", options: ["Dựa vào ý chí", "Để điện thoại ở phòng khác", "Xóa mạng xã hội"], answer: 1, explain: "putting the phone in another room appears to work better." },
          { kind: "mcq", prompt: "'Turning off notifications led to large improvements in test scores.'", options: ["YES", "NO", "NOT GIVEN"], answer: 1, explain: "modest but consistent improvements: không phải large." },
        ],
      },
      {
        title: "Passage 2 · Ngôn ngữ biến mất",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "Linguists estimate that around 7,000 languages are spoken in the world today, yet nearly half of them are considered endangered. A language is usually described as endangered when children no longer learn it as their first language at home. Once that happens, it may disappear within two or three generations.\n\n" +
          "The causes are rarely simple. Economic pressure often plays a central role: parents may choose to raise their children in a national or global language because they believe it will lead to better jobs. Migration to cities, where a single dominant language is used in schools and workplaces, speeds up the process.\n\n" +
          "Revival is possible, but it requires sustained effort. Welsh, for example, was in steep decline for much of the twentieth century. Its recovery is generally attributed to Welsh-language schools, television and legal status, rather than to any single policy. Researchers stress that technology alone, such as apps and online dictionaries, cannot save a language unless people actually use it in everyday life.",
        questions: [
          { kind: "fill", prompt: "About ___ languages are spoken today. (số)", answers: ["7,000", "7000"], explain: "around 7,000 languages." },
          { kind: "mcq", prompt: "Một ngôn ngữ được coi là nguy cấp khi:", options: ["Có ít hơn 1.000 người nói", "Trẻ em không còn học nó làm tiếng mẹ đẻ ở nhà", "Không có chữ viết"], answer: 1, explain: "children no longer learn it as their first language at home." },
          { kind: "mcq", prompt: "Yếu tố nào được nói là đóng vai trò trung tâm?", options: ["Áp lực kinh tế", "Chiến tranh", "Thiên tai"], answer: 0, explain: "Economic pressure often plays a central role." },
          { kind: "mcq", prompt: "Sự phục hồi của tiếng Wales là nhờ:", options: ["Một chính sách duy nhất", "Kết hợp trường học, truyền hình và địa vị pháp lý", "Ứng dụng điện thoại"], answer: 1, explain: "rather than to any single policy." },
          { kind: "mcq", prompt: "'Apps can save a language even if people do not speak it daily.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "technology alone cannot save a language unless people actually use it." },
          { kind: "mcq", prompt: "'Welsh is now spoken by more people than in 1900.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Bài không so sánh số người nói với năm 1900." },
        ],
      },
    ],
    writing: {
      task: "Some people think that governments should spend money on preserving minority languages and cultures, while others believe this money would be better spent on other public services. Discuss both views and give your own opinion.",
      minWords: 250, minutes: 30,
    },
    speaking: [
      { part: 1, q: "Do you often use your phone when you are with friends?" },
      { part: 2, q: "Describe a place in your city that you think could be improved.", cue: ["where it is", "what it is like now", "what changes you would make", "and explain why these changes would be good for people"] },
      { part: 3, q: "Who should be responsible for making cities better places to live: governments or citizens?" },
    ],
  },
];
