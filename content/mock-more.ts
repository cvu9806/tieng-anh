import type { MockTest } from "./mock.ts";

// Giai đoạn 2: thêm đề thi thử 3–6.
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
  {
    id: "mock-5",
    title: "Đề thi thử 5",
    minStage: 6,
    listening: [
      {
        title: "Part 3 · Góp ý cho bài luận",
        intro: "Hai sinh viên và giảng viên trao đổi về bài luận về du lịch bền vững. Nghe tối đa 2 lần.",
        text:
          "Dr Hall: So, Mai, Jack, I've read your draft on sustainable tourism. Overall it's promising, but the structure needs work. " +
          "Mai: We weren't sure whether to start with the case studies or the theory. " +
          "Dr Hall: I'd put the theory first, but keep it short. At the moment it takes up almost half the essay, which is far too much. " +
          "Jack: We could cut the section on the history of mass tourism. " +
          "Dr Hall: Actually, I'd keep that, because it explains why the problem exists. What you could cut is the long list of definitions. " +
          "Mai: OK. And what about the case studies? We used Venice and Bhutan. " +
          "Dr Hall: Venice works well. Bhutan is interesting, but it's such an unusual case that it's hard to draw general lessons from it. Have you thought about somewhere closer to home, like Hoi An? " +
          "Jack: That's a good idea. There's a lot of recent data on visitor numbers there. " +
          "Dr Hall: Exactly. Finally, your conclusion simply repeats the introduction. I'd like to see some recommendations for local governments instead. " +
          "Mai: So, practical recommendations rather than a summary. " +
          "Dr Hall: That's right. And please submit the revised version by the twenty-first, not the twenty-eighth as I said earlier, because I'm away that week.",
        questions: [
          { kind: "mcq", prompt: "Vấn đề chính về bố cục là gì?", options: ["Thiếu phần lý thuyết", "Phần lý thuyết quá dài", "Không có ví dụ"], answer: 1, explain: "it takes up almost half the essay, which is far too much." },
          { kind: "mcq", prompt: "Giảng viên khuyên cắt phần nào?", options: ["Lịch sử du lịch đại trà", "Danh sách định nghĩa dài", "Ví dụ Venice"], answer: 1, explain: "What you could cut is the long list of definitions." },
          { kind: "mcq", prompt: "Vì sao ví dụ Bhutan chưa tốt?", options: ["Thiếu số liệu", "Quá đặc biệt nên khó rút ra bài học chung", "Quá quen thuộc"], answer: 1, explain: "such an unusual case that it's hard to draw general lessons." },
          { kind: "fill", prompt: "New case study suggested: ___ (tên địa danh)", answers: ["Hoi An"], explain: "like Hoi An." },
          { kind: "mcq", prompt: "Kết bài nên có gì?", options: ["Tóm tắt lại mở bài", "Khuyến nghị cho chính quyền địa phương", "Thêm ví dụ mới"], answer: 1, explain: "recommendations for local governments." },
          { kind: "fill", prompt: "Deadline: the ___ (số ngày)", answers: ["21st", "21", "twenty-first"], explain: "by the twenty-first, not the twenty-eighth." },
        ],
      },
      {
        title: "Part 4 · Bài giảng về rừng ngập mặn",
        intro: "Bạn nghe một bài giảng về rừng ngập mặn và biến đổi khí hậu. Nghe tối đa 2 lần.",
        text:
          "In today's lecture I want to look at mangrove forests, which grow along tropical coastlines where the sea meets the land. For a long time, mangroves were regarded as unproductive swamps, and huge areas were cleared for shrimp farms and coastal development. Globally, around a third of all mangroves have been lost since the nineteen-eighties. " +
          "Scientists now recognise that mangroves are remarkably valuable. First, they act as a natural barrier. Their dense roots reduce the height of waves, which protects coastal communities from storms. Second, they are nurseries for fish: many commercially important species spend their early lives among the roots. " +
          "But the most striking finding concerns carbon. Mangroves store carbon not mainly in their trees, but in the waterlogged soil beneath them, where it can remain for thousands of years. Per hectare, they can hold up to four times as much carbon as tropical rainforests. " +
          "Restoration, however, is not as simple as planting trees. Many early projects failed because seedlings were planted in the wrong places, often too low on the shore, where they were drowned by the tide. More successful projects focus on restoring the natural flow of water and then allowing mangroves to return by themselves.",
        questions: [
          { kind: "mcq", prompt: "Trước đây rừng ngập mặn bị coi là:", options: ["Nguồn gỗ quý", "Đầm lầy vô dụng", "Khu bảo tồn"], answer: 1, explain: "regarded as unproductive swamps." },
          { kind: "fill", prompt: "About a ___ of mangroves have been lost since the 1980s. (ONE WORD)", answers: ["third"], explain: "around a third." },
          { kind: "mcq", prompt: "Rừng ngập mặn bảo vệ bờ biển bằng cách:", options: ["Làm giảm độ cao của sóng", "Làm tăng lượng cá", "Hút nước mưa"], answer: 0, explain: "reduce the height of waves." },
          { kind: "fill", prompt: "Most carbon is stored in the ___ beneath the trees. (ONE WORD)", answers: ["soil"], explain: "in the waterlogged soil." },
          { kind: "mcq", prompt: "So với rừng mưa nhiệt đới, mỗi héc-ta rừng ngập mặn giữ carbon:", options: ["Bằng một nửa", "Gấp tới 4 lần", "Gấp 10 lần"], answer: 1, explain: "up to four times as much." },
          { kind: "mcq", prompt: "Vì sao nhiều dự án trồng lại thất bại?", options: ["Thiếu tiền", "Trồng sai chỗ, quá thấp nên bị thủy triều nhấn chìm", "Cây bị chặt trộm"], answer: 1, explain: "planted in the wrong places, often too low... drowned by the tide." },
        ],
      },
    ],
    reading: [
      {
        title: "Passage 1 · Hiệu ứng chi phí chìm",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "A. Imagine you have paid for an expensive concert ticket, but on the night you feel unwell and would rather stay at home. Many people go anyway, reasoning that otherwise the money would be 'wasted'. Economists call this the sunk cost fallacy: allowing past costs, which cannot be recovered, to influence present decisions.\n\n" +
          "B. The effect is not limited to individuals. Governments and companies frequently continue funding failing projects because so much has already been invested. The Concorde aircraft is often cited as an example: both the British and French governments kept supporting it long after it became clear that it would never be profitable.\n\n" +
          "C. Psychologists have offered several explanations. One is loss aversion, the tendency to feel losses more strongly than equivalent gains. Abandoning a project forces us to accept a loss, whereas continuing allows us to hope that the investment will eventually pay off. Another explanation is the desire to appear consistent: decision-makers may fear that changing course will be seen as an admission that they were wrong.\n\n" +
          "D. Interestingly, some researchers argue that the fallacy is not always irrational. Continuing with a commitment can build a reputation for reliability, which may bring long-term benefits. Nevertheless, most experts agree that, in financial decisions at least, the only costs and benefits that should matter are those that lie in the future.",
        questions: [
          { kind: "mcq", prompt: "Chi phí chìm là:", options: ["Chi phí trong tương lai", "Chi phí đã bỏ ra và không lấy lại được", "Chi phí ẩn"], answer: 1, explain: "past costs, which cannot be recovered." },
          { kind: "mcq", prompt: "Ví dụ Concorde minh họa điều gì?", options: ["Chính phủ cũng mắc sai lầm chi phí chìm", "Máy bay rất có lãi", "Anh và Pháp hợp tác tốt"], answer: 0, explain: "kept supporting it long after... never be profitable." },
          { kind: "fill", prompt: "Feeling losses more strongly than gains is called loss ___. (ONE WORD)", answers: ["aversion"], explain: "loss aversion." },
          { kind: "mcq", prompt: "Tiêu đề phù hợp nhất cho đoạn C:", options: ["Why we struggle to walk away", "The history of aircraft", "How to buy concert tickets"], answer: 0, explain: "Giải thích vì sao khó bỏ cuộc." },
          { kind: "mcq", prompt: "'Some researchers believe the fallacy can sometimes be beneficial.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 0, explain: "not always irrational... long-term benefits." },
          { kind: "mcq", prompt: "'The Concorde project cost more than any other aircraft in history.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Bài không so sánh chi phí." },
          { kind: "mcq", prompt: "Theo đa số chuyên gia, trong quyết định tài chính nên xét:", options: ["Chi phí đã bỏ ra", "Chỉ chi phí và lợi ích trong tương lai", "Uy tín cá nhân"], answer: 1, explain: "the only costs and benefits that should matter are those that lie in the future." },
        ],
      },
      {
        title: "Passage 2 · Song ngữ và trí não",
        intro: "Đọc đoạn văn và trả lời câu hỏi (YES / NO / NOT GIVEN theo quan điểm tác giả).",
        text:
          "For decades, raising children with two languages was thought to cause confusion and delay. That view has been largely abandoned. Over the past twenty years, a wave of studies has suggested that bilingual people enjoy a so-called 'bilingual advantage', performing better on tasks that require switching attention or ignoring distractions.\n\n" +
          "The claim proved enormously popular, and it is easy to see why: it offered a simple, hopeful message to parents. Yet the evidence is less solid than the headlines implied. Several large studies, involving thousands of participants, have failed to find any consistent advantage, and some researchers suspect that positive results were more likely to be published than negative ones.\n\n" +
          "None of this means that learning a second language is a waste of effort. The case for bilingualism, in my view, never needed to rest on brain-training benefits. Speaking two languages opens doors to other cultures, careers and relationships, and those rewards are real whether or not it also sharpens attention.",
        questions: [
          { kind: "mcq", prompt: "Trước đây người ta nghĩ nuôi con song ngữ sẽ:", options: ["Giúp trẻ thông minh hơn", "Gây rối và chậm phát triển", "Không ảnh hưởng gì"], answer: 1, explain: "thought to cause confusion and delay." },
          { kind: "mcq", prompt: "'The bilingual advantage has been clearly proven.'", options: ["YES", "NO", "NOT GIVEN"], answer: 1, explain: "the evidence is less solid... failed to find any consistent advantage." },
          { kind: "mcq", prompt: "'Positive results may have been published more often than negative ones.'", options: ["YES", "NO", "NOT GIVEN"], answer: 0, explain: "positive results were more likely to be published." },
          { kind: "mcq", prompt: "'Children should start a second language before the age of five.'", options: ["YES", "NO", "NOT GIVEN"], answer: 2, explain: "Bài không nói về độ tuổi bắt đầu." },
          { kind: "mcq", prompt: "'Learning a second language is still worthwhile.'", options: ["YES", "NO", "NOT GIVEN"], answer: 0, explain: "None of this means... a waste of effort; rewards are real." },
          { kind: "fill", prompt: "Large studies involved ___ of participants. (ONE WORD)", answers: ["thousands"], explain: "thousands of participants." },
        ],
      },
    ],
    writing: {
      task: "Some people argue that it is more important for governments to spend money on public transport than on building new roads. To what extent do you agree or disagree?",
      minWords: 250, minutes: 30,
    },
    speaking: [
      { part: 1, q: "Is there anything you would like to learn in the future?" },
      { part: 2, q: "Describe a decision you made that you later regretted.", cue: ["what the decision was", "when and why you made it", "what happened as a result", "and explain why you regretted it"] },
      { part: 3, q: "Why do some people find it difficult to change their minds, even when the evidence is against them?" },
    ],
  },
  {
    id: "mock-6",
    title: "Đề thi thử 6",
    minStage: 7,
    listening: [
      {
        title: "Part 3 · Thảo luận dự án nghiên cứu",
        intro: "Hai nghiên cứu sinh bàn về thiết kế khảo sát. Nghe tối đa 2 lần.",
        text:
          "Priya: I've been looking at our pilot survey results, and I'm a bit worried. Only forty per cent of people completed it. " +
          "Sam: Forty? I thought it was closer to sixty. " +
          "Priya: Sixty per cent started it, but a third of those gave up halfway through. " +
          "Sam: Then the length is probably the issue. Thirty questions is a lot. " +
          "Priya: Maybe, but when I looked more closely, most people dropped out at the same point, the section on household income. " +
          "Sam: Ah, so it's not the length, it's the sensitivity of the questions. People don't like revealing how much they earn. " +
          "Priya: Exactly. I wondered about removing that section altogether. " +
          "Sam: I'd be reluctant to do that. Income is one of our key variables. What if we asked for a range rather than an exact figure, and moved it to the very end? " +
          "Priya: That's clever. By then they've already invested time, so they're more likely to finish. " +
          "Sam: And we should mention at the start that all answers are anonymous. " +
          "Priya: Agreed. Shall we run a second pilot with twenty people before the main study? " +
          "Sam: Let's make it fifty. Twenty is too small to tell us anything reliable.",
        questions: [
          { kind: "fill", prompt: "Completion rate of the pilot: ___% (số)", answers: ["40", "forty"], explain: "Only forty per cent completed it." },
          { kind: "mcq", prompt: "Sam ban đầu nghĩ nguyên nhân là:", options: ["Câu hỏi nhạy cảm", "Khảo sát quá dài", "Lỗi kỹ thuật"], answer: 1, explain: "the length is probably the issue." },
          { kind: "mcq", prompt: "Nguyên nhân thật sự:", options: ["Phần hỏi về thu nhập hộ gia đình", "Phần hỏi tuổi", "Câu hỏi quá dễ"], answer: 0, explain: "dropped out at... household income." },
          { kind: "mcq", prompt: "Sam đề xuất gì với câu hỏi thu nhập?", options: ["Bỏ hẳn", "Hỏi khoảng thu nhập và chuyển xuống cuối", "Đặt lên đầu"], answer: 1, explain: "asked for a range... moved it to the very end." },
          { kind: "fill", prompt: "Tell participants at the start that answers are ___. (ONE WORD)", answers: ["anonymous"], explain: "all answers are anonymous." },
          { kind: "fill", prompt: "Second pilot size: ___ people (số)", answers: ["50", "fifty"], explain: "Let's make it fifty." },
        ],
      },
      {
        title: "Part 4 · Bài giảng về ký ức và nhân chứng",
        intro: "Bạn nghe bài giảng tâm lý học về lời khai nhân chứng. Nghe tối đa 2 lần.",
        text:
          "Today we turn to eyewitness memory, an area where psychology has had a direct impact on the legal system. Most people assume that memory works like a video recording: we store what we saw and later replay it. In fact, memory is reconstructive. Each time we recall an event, we rebuild it, and in doing so we may unknowingly add or change details. " +
          "A classic series of experiments in the nineteen-seventies showed how easily this happens. Participants watched a film of a car accident and were then asked how fast the cars were going when they either 'hit' or 'smashed into' each other. Those who heard the word 'smashed' gave higher estimates of speed, and a week later they were more than twice as likely to report seeing broken glass, although there was none in the film. " +
          "These findings have practical consequences. Police are now trained to avoid leading questions and to let witnesses describe events in their own words first. Line-ups have also changed: the officer running a line-up should not know which person is the suspect, because even unintentional signals can influence the witness. " +
          "Finally, it's worth stressing that confidence is a poor guide to accuracy over time. A witness who becomes more certain with each retelling is not necessarily remembering better; they may simply be repeating a story that has become more familiar.",
        questions: [
          { kind: "mcq", prompt: "Theo bài giảng, trí nhớ hoạt động như:", options: ["Một đoạn video ghi lại", "Một quá trình dựng lại mỗi lần nhớ", "Một kho không đổi"], answer: 1, explain: "memory is reconstructive." },
          { kind: "fill", prompt: "Participants who heard 'smashed' gave higher estimates of ___. (ONE WORD)", answers: ["speed"], explain: "higher estimates of speed." },
          { kind: "mcq", prompt: "Một tuần sau, nhóm nghe 'smashed' thường báo cáo thấy gì?", options: ["Người bị thương", "Kính vỡ, dù trong phim không có", "Cảnh sát"], answer: 1, explain: "broken glass, although there was none." },
          { kind: "fill", prompt: "Police should avoid ___ questions. (ONE WORD)", answers: ["leading"], explain: "avoid leading questions." },
          { kind: "mcq", prompt: "Người điều hành buổi nhận diện nghi phạm nên:", options: ["Biết ai là nghi phạm", "Không biết ai là nghi phạm", "Là nhân chứng"], answer: 1, explain: "should not know which person is the suspect." },
          { kind: "mcq", prompt: "Kết luận về sự tự tin của nhân chứng:", options: ["Càng tự tin càng chính xác", "Tự tin theo thời gian không phải là dấu hiệu tốt của độ chính xác", "Nhân chứng không bao giờ tự tin"], answer: 1, explain: "confidence is a poor guide to accuracy over time." },
        ],
      },
    ],
    reading: [
      {
        title: "Passage 1 · Thành phố về đêm",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "A. Artificial light has transformed human life, allowing work and leisure to continue long after sunset. Yet researchers increasingly regard excessive night-time lighting as a form of pollution. Satellite data suggest that the area of the Earth's surface that is artificially lit grew by around two per cent a year between 2012 and 2016.\n\n" +
          "B. The ecological consequences are now well documented. Migrating birds, which navigate partly by the stars, can become disoriented by brightly lit buildings. Sea turtle hatchlings, which instinctively move towards the brighter horizon over the ocean, may instead crawl inland towards roads. Insects are drawn to street lamps in such numbers that some scientists link lighting to declining insect populations.\n\n" +
          "C. Humans are affected too. Exposure to bright light in the evening suppresses melatonin, a hormone that regulates sleep. While the long-term health effects remain a subject of debate, several studies have found associations between night-time light exposure and poorer sleep quality.\n\n" +
          "D. Unlike many environmental problems, light pollution is relatively easy to reverse. Shielding lamps so that they point downwards, using warmer colours and dimming lights late at night can cut wasted light dramatically, often while saving energy. A growing number of towns have applied for 'dark sky' status, which some have turned into a draw for tourists hoping to see the stars.",
        questions: [
          { kind: "fill", prompt: "The lit area grew by around ___% a year (2012–2016). (số)", answers: ["2", "two"], explain: "around two per cent a year." },
          { kind: "mcq", prompt: "Vì sao chim di cư bị ảnh hưởng?", options: ["Chúng định hướng một phần nhờ sao", "Chúng sợ tiếng ồn", "Chúng thiếu thức ăn"], answer: 0, explain: "navigate partly by the stars." },
          { kind: "mcq", prompt: "Rùa con mới nở có thể:", options: ["Bò về phía biển nhanh hơn", "Bò vào đất liền về phía đường", "Không nở được"], answer: 1, explain: "crawl inland towards roads." },
          { kind: "mcq", prompt: "'Scientists agree on the long-term health effects of evening light.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "remain a subject of debate." },
          { kind: "fill", prompt: "Evening light suppresses ___, a sleep hormone. (ONE WORD)", answers: ["melatonin"], explain: "suppresses melatonin." },
          { kind: "mcq", prompt: "Tiêu đề phù hợp cho đoạn D:", options: ["A problem with simple solutions", "Why insects love lamps", "The cost of satellites"], answer: 0, explain: "relatively easy to reverse." },
          { kind: "mcq", prompt: "'Dark sky towns earn more from tourism than other towns.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Chỉ nói thu hút du khách, không so sánh thu nhập." },
        ],
      },
      {
        title: "Passage 2 · Năng suất và giờ làm",
        intro: "Đọc đoạn văn và trả lời câu hỏi.",
        text:
          "In 1930, the economist John Maynard Keynes predicted that, within a century, rising productivity would allow people to work as little as fifteen hours a week. Productivity did rise roughly as he expected, but working hours fell far less. Why?\n\n" +
          "One explanation is that people chose more consumption rather than more leisure: as incomes rose, so did expectations about housing, travel and technology. Another points to the nature of modern work. In many professional jobs, hours are treated as a signal of commitment, and employees who leave early may fear being overlooked for promotion.\n\n" +
          "There is also evidence that long hours are counterproductive. A frequently cited study of munitions workers during the First World War found that output per hour fell sharply after about fifty hours a week, so that those working seventy hours produced little more than those working fifty-five. More recent research in office settings points in a similar direction, although measuring the output of knowledge workers is notoriously difficult.",
        questions: [
          { kind: "fill", prompt: "Keynes predicted a working week of ___ hours. (số)", answers: ["15", "fifteen"], explain: "as little as fifteen hours a week." },
          { kind: "mcq", prompt: "Dự đoán nào của Keynes gần đúng?", options: ["Giờ làm giảm mạnh", "Năng suất tăng", "Cả hai"], answer: 1, explain: "Productivity did rise roughly as he expected, but working hours fell far less." },
          { kind: "mcq", prompt: "Một lý do giờ làm vẫn dài:", options: ["Năng suất giảm", "Giờ làm được coi là dấu hiệu tận tụy", "Luật cấm làm ít giờ"], answer: 1, explain: "hours are treated as a signal of commitment." },
          { kind: "mcq", prompt: "Nghiên cứu công nhân thời Thế chiến I cho thấy:", options: ["Làm 70 giờ cho sản lượng gấp đôi 55 giờ", "Sau khoảng 50 giờ, sản lượng mỗi giờ giảm mạnh", "Giờ làm không ảnh hưởng"], answer: 1, explain: "output per hour fell sharply after about fifty hours." },
          { kind: "mcq", prompt: "'Measuring the output of office workers is straightforward.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 1, explain: "notoriously difficult." },
          { kind: "mcq", prompt: "'Keynes himself worked fewer than fifteen hours a week.'", options: ["TRUE", "FALSE", "NOT GIVEN"], answer: 2, explain: "Bài không nhắc giờ làm của Keynes." },
        ],
      },
    ],
    writing: {
      task: "In many workplaces, employees are expected to be available by phone and email outside working hours. Why is this happening? Is it a positive or negative development?",
      minWords: 250, minutes: 30,
    },
    speaking: [
      { part: 1, q: "How do you usually spend your evenings?" },
      { part: 2, q: "Describe a time when you changed your opinion about something important.", cue: ["what your original opinion was", "what made you change it", "how long it took", "and explain how you feel about the change now"] },
      { part: 3, q: "Should employers have the right to contact staff outside working hours? Why or why not?" },
    ],
  },
];
