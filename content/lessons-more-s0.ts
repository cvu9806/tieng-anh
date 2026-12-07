import type { Lesson } from "./types.ts";

// Giai đoạn 2: thêm bài cho Chặng 0 (lên 15 bài).
export const MORE_S0: Lesson[] = [
  {
    id: "s0-u4-l1", stage: 0, unit: "Đồ vật quanh ta", title: "Số nhiều và this / that / these / those", minutes: 10, skill: "grammar",
    goal: "Nói về một hay nhiều đồ vật, ở gần hay ở xa: this pen, those files.",
    explain: [
      { heading: "Danh từ số nhiều", body: "Thường thêm -s: pen → pens. Sau s, sh, ch, x thêm -es: box → boxes. Phụ âm + y đổi thành -ies: company → companies. Bất quy tắc: person → people, man → men, woman → women, child → children." },
      { heading: "this / that / these / those", body: "this (cái này, gần, số ít) – these (những cái này, gần, số nhiều). that (cái kia, xa, số ít) – those (những cái kia, xa, số nhiều)." },
      { heading: "Động từ đi theo", body: "This is my desk. These are my files. Số nhiều thì dùng are." },
    ],
    examples: [
      { en: "This is my laptop.", vi: "Đây là máy tính xách tay của tôi." },
      { en: "Those people are from the sales team.", vi: "Những người kia ở nhóm bán hàng." },
      { en: "These boxes are very heavy.", vi: "Những cái hộp này rất nặng." },
    ],
    vocab: [
      { en: "box", vi: "hộp" },
      { en: "file", vi: "tài liệu, hồ sơ" },
      { en: "people", vi: "người (số nhiều)" },
      { en: "company", vi: "công ty" },
      { en: "heavy", vi: "nặng" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Số nhiều của 'company' là:", options: ["companys", "companies", "companyes"], answer: 1, explain: "Phụ âm + y → -ies." },
      { kind: "mcq", prompt: "___ are my colleagues. (ở gần)", options: ["This", "These", "That"], answer: 1, explain: "Gần + số nhiều → these." },
      { kind: "mcq", prompt: "Số nhiều của 'person' là:", options: ["persons", "people", "peoples"], answer: 1, explain: "person → people." },
      { kind: "fill", prompt: "Hai cái hộp: two ___", answers: ["boxes"], explain: "x → thêm -es." },
      { kind: "listen", audio: "Those files on the table are for the meeting.", prompt: "Tài liệu ở đâu?", options: ["Trên bàn", "Trong tủ", "Trong máy tính"], answer: 0, explain: "on the table." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["are", "These", "pens", "my"], answer: "These are my pens", explain: "These + are." },
    ],
  },
  {
    id: "s0-u4-l2", stage: 0, unit: "Đồ vật quanh ta", title: "Đồ dùng văn phòng, màu sắc và tính từ", minutes: 10, skill: "vocab",
    goal: "Gọi tên đồ dùng văn phòng và mô tả đơn giản: a big black bag.",
    explain: [
      { heading: "Tính từ đứng trước danh từ", body: "Tiếng Việt: túi đen. Tiếng Anh: black bag. Tính từ không thêm -s: two black bags (không phải blacks bags)." },
      { heading: "Màu sắc", body: "black (đen), white (trắng), red (đỏ), blue (xanh dương), green (xanh lá), yellow (vàng), grey (xám), brown (nâu)." },
      { heading: "Kích cỡ trước màu", body: "a big black bag, a small white cup. Kích cỡ đứng trước màu sắc." },
    ],
    examples: [
      { en: "I have a small blue notebook.", vi: "Tôi có một cuốn sổ nhỏ màu xanh." },
      { en: "The printer is next to the white cupboard.", vi: "Máy in ở cạnh tủ trắng." },
    ],
    vocab: [
      { en: "printer", vi: "máy in" },
      { en: "notebook", vi: "sổ tay" },
      { en: "cupboard", vi: "tủ" },
      { en: "charger", vi: "sạc" },
      { en: "grey", vi: "xám" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Cách nói đúng:", options: ["a bag black", "a black bag", "a blacks bag"], answer: 1, explain: "Tính từ đứng trước danh từ." },
      { kind: "mcq", prompt: "Cách nói đúng:", options: ["two reds chairs", "two red chairs", "two chairs reds"], answer: 1, explain: "Tính từ không thêm -s." },
      { kind: "mcq", prompt: "Thứ tự đúng:", options: ["a black big bag", "a big black bag", "a bag big black"], answer: 1, explain: "Kích cỡ trước màu sắc." },
      { kind: "fill", prompt: "Máy in tiếng Anh là ___", answers: ["printer", "a printer"], explain: "printer." },
      { kind: "listen", audio: "Can you give me my phone charger? It's the white one on my desk.", prompt: "Cái sạc màu gì?", options: ["Đen", "Trắng", "Xám"], answer: 1, explain: "the white one." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["a", "I", "have", "notebook", "blue"], answer: "I have a blue notebook", explain: "a + màu + danh từ." },
    ],
  },
  {
    id: "s0-u4-l3", stage: 0, unit: "Đồ vật quanh ta", title: "Câu hỏi What, Where, When, Who", minutes: 11, skill: "grammar",
    goal: "Đặt câu hỏi lấy thông tin cơ bản ở chỗ làm.",
    explain: [
      { heading: "Bốn từ để hỏi", body: "What (cái gì), Where (ở đâu), When (khi nào), Who (ai)." },
      { heading: "Với to be", body: "Từ hỏi + is/are + chủ ngữ: Where is the meeting room? Who is your manager?" },
      { heading: "Với động từ thường", body: "Từ hỏi + do/does + chủ ngữ + động từ: What do you do? When does the meeting start? Không nói 'When the meeting starts?'" },
    ],
    examples: [
      { en: "What do you do? I'm an accountant.", vi: "Bạn làm nghề gì? Tôi là kế toán." },
      { en: "Where is the meeting room?", vi: "Phòng họp ở đâu?" },
      { en: "When does the training start?", vi: "Buổi đào tạo bắt đầu khi nào?" },
    ],
    vocab: [
      { en: "accountant", vi: "kế toán" },
      { en: "training", vi: "buổi đào tạo" },
      { en: "start", vi: "bắt đầu" },
      { en: "finish", vi: "kết thúc" },
    ],
    exercises: [
      { kind: "mcq", prompt: "___ is your manager? – Mr Nam.", options: ["What", "Who", "Where"], answer: 1, explain: "Hỏi người → Who." },
      { kind: "mcq", prompt: "___ is the toilet? – On the second floor.", options: ["Where", "When", "Who"], answer: 0, explain: "Hỏi nơi chốn → Where." },
      { kind: "mcq", prompt: "When ___ the meeting start?", options: ["is", "does", "do"], answer: 1, explain: "the meeting = số ít → does." },
      { kind: "fill", prompt: "___ do you do? – I'm a designer. (hỏi nghề)", answers: ["what"], explain: "What do you do?" },
      { kind: "listen", audio: "The training starts at two o'clock in room three.", prompt: "Buổi đào tạo ở đâu?", options: ["Phòng 2", "Phòng 3", "Phòng 12"], answer: 1, explain: "in room three." },
      { kind: "order", prompt: "Sắp xếp thành câu hỏi", words: ["does", "When", "finish", "work"], answer: "When does work finish", explain: "When + does + chủ ngữ + V." },
    ],
  },
  {
    id: "s0-u5-l1", stage: 0, unit: "Cuộc sống của tôi", title: "Gia đình và tuổi: have / has, How old", minutes: 10, skill: "vocab",
    goal: "Giới thiệu gia đình ngắn gọn với đồng nghiệp mới.",
    explain: [
      { heading: "have và has", body: "I/you/we/they have; he/she/it has. I have two children. She has a brother." },
      { heading: "Hỏi tuổi", body: "How old are you? – I'm 28 (years old). How old is your son? – He's five. Tiếng Anh dùng to be, không dùng have để nói tuổi." },
      { heading: "Thành viên gia đình", body: "parents (bố mẹ), husband (chồng), wife (vợ), son (con trai), daughter (con gái), brother (anh/em trai), sister (chị/em gái)." },
    ],
    examples: [
      { en: "I have a wife and one daughter.", vi: "Tôi có vợ và một con gái." },
      { en: "My sister is thirty years old.", vi: "Chị tôi 30 tuổi." },
      { en: "Do you have any children?", vi: "Bạn có con chưa?" },
    ],
    vocab: [
      { en: "parents", vi: "bố mẹ" },
      { en: "husband", vi: "chồng" },
      { en: "wife", vi: "vợ" },
      { en: "daughter", vi: "con gái" },
      { en: "son", vi: "con trai" },
    ],
    exercises: [
      { kind: "mcq", prompt: "She ___ two brothers.", options: ["have", "has", "is"], answer: 1, explain: "she → has." },
      { kind: "mcq", prompt: "Nói tuổi đúng:", options: ["I have 28 years.", "I am 28 years old.", "I am 28 years."], answer: 1, explain: "to be + tuổi (years old)." },
      { kind: "mcq", prompt: "___ old is your daughter?", options: ["What", "How", "Who"], answer: 1, explain: "How old." },
      { kind: "fill", prompt: "Con gái tiếng Anh là ___", answers: ["daughter"], explain: "daughter." },
      { kind: "listen", audio: "I have one brother. He is twenty-five and he works in a bank.", prompt: "Anh/em trai của người nói làm ở đâu?", options: ["Ngân hàng", "Bệnh viện", "Trường học"], answer: 0, explain: "works in a bank." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["have", "I", "children", "two"], answer: "I have two children", explain: "I + have." },
    ],
  },
  {
    id: "s0-u5-l2", stage: 0, unit: "Cuộc sống của tôi", title: "Thích và không thích: like, love, hate + V-ing", minutes: 10, skill: "grammar",
    goal: "Nói sở thích của mình và hỏi sở thích của đồng nghiệp.",
    explain: [
      { heading: "Mức độ", body: "love (rất thích) > like (thích) > don't mind (không ngại) > don't like (không thích) > hate (ghét)." },
      { heading: "Sau like/love/hate là V-ing", body: "I like reading. She loves cooking. I hate getting up early." },
      { heading: "Hỏi sở thích", body: "Do you like coffee? – Yes, I do. / No, I don't. What do you like doing at the weekend?" },
    ],
    examples: [
      { en: "I love playing badminton after work.", vi: "Tôi rất thích chơi cầu lông sau giờ làm." },
      { en: "She doesn't like working late.", vi: "Cô ấy không thích làm muộn." },
      { en: "What do you like doing at the weekend?", vi: "Cuối tuần bạn thích làm gì?" },
    ],
    vocab: [
      { en: "badminton", vi: "cầu lông" },
      { en: "cooking", vi: "nấu ăn" },
      { en: "get up early", vi: "dậy sớm" },
      { en: "don't mind", vi: "không ngại" },
    ],
    exercises: [
      { kind: "mcq", prompt: "I like ___ to music.", options: ["listen", "listening", "listens"], answer: 1, explain: "like + V-ing." },
      { kind: "mcq", prompt: "He ___ like coffee.", options: ["don't", "doesn't", "isn't"], answer: 1, explain: "he → doesn't." },
      { kind: "mcq", prompt: "Mức mạnh nhất:", options: ["like", "love", "don't mind"], answer: 1, explain: "love = rất thích." },
      { kind: "fill", prompt: "I hate ___ up early. (get)", answers: ["getting"], explain: "hate + V-ing: getting (gấp đôi t)." },
      { kind: "listen", audio: "I don't really like running, but I love swimming on Sunday mornings.", prompt: "Người nói thích làm gì?", options: ["Chạy bộ", "Bơi", "Đạp xe"], answer: 1, explain: "I love swimming." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["cooking", "She", "loves"], answer: "She loves cooking", explain: "love + V-ing." },
    ],
  },
  {
    id: "s0-u5-l3", stage: 0, unit: "Cuộc sống của tôi", title: "Gọi món ở căng tin: I'd like..., Can I have...?", minutes: 10, skill: "speaking",
    goal: "Gọi đồ ăn, đồ uống lịch sự và hiểu câu hỏi của người bán.",
    explain: [
      { heading: "Gọi món", body: "I'd like a coffee, please. (I'd like = I would like, lịch sự hơn I want). Can I have a sandwich, please?" },
      { heading: "Người bán hỏi", body: "Anything else? (Còn gì nữa không?) – No, that's all, thanks. To eat in or take away? (Ăn tại chỗ hay mang đi?)" },
      { heading: "Đồ uống", body: "a cup of tea, a glass of water, a bottle of juice. Hot or iced? (Nóng hay đá?)" },
    ],
    examples: [
      { en: "I'd like an iced coffee, please.", vi: "Cho tôi một cà phê đá." },
      { en: "Can I have a chicken sandwich to take away?", vi: "Cho tôi một bánh mì gà mang đi." },
      { en: "No, that's all, thanks.", vi: "Không, vậy thôi, cảm ơn." },
    ],
    vocab: [
      { en: "take away", vi: "mang đi" },
      { en: "eat in", vi: "ăn tại chỗ" },
      { en: "a glass of water", vi: "một cốc nước" },
      { en: "anything else", vi: "còn gì nữa không" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Cách gọi món lịch sự:", options: ["Give me coffee.", "I'd like a coffee, please.", "Coffee now."], answer: 1, explain: "I'd like..., please." },
      { kind: "mcq", prompt: "'Anything else?' – bạn không cần gì thêm:", options: ["Yes, please.", "No, that's all, thanks.", "I'm fine."], answer: 1, explain: "That's all = vậy thôi." },
      { kind: "fill", prompt: "To eat in or take ___? (mang đi)", answers: ["away"], explain: "take away." },
      { kind: "listen", audio: "Hi, can I have a large iced tea and a chicken salad, please? To take away.", prompt: "Khách gọi gì?", options: ["Trà đá lớn và salad gà", "Cà phê nóng và bánh mì", "Nước cam và salad"], answer: 0, explain: "a large iced tea and a chicken salad." },
      { kind: "listen", audio: "That's eight dollars fifty, please.", prompt: "Hết bao nhiêu tiền?", options: ["$8.15", "$8.50", "$18.50"], answer: 1, explain: "eight dollars fifty." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["like", "I'd", "tea", "a", "please"], answer: "I'd like a tea please", explain: "I'd like + món + please." },
    ],
  },
  {
    id: "s0-u5-l4", stage: 0, unit: "Cuộc sống của tôi", title: "Giá tiền và mua sắm: How much is / are...?", minutes: 11, skill: "listening",
    goal: "Hỏi giá và nghe đúng số tiền, phân biệt fifteen và fifty.",
    explain: [
      { heading: "Hỏi giá", body: "How much is this shirt? (số ít) / How much are these shoes? (số nhiều). Trả lời: It's 20 dollars. / They're 45 dollars." },
      { heading: "-teen và -ty", body: "thirteen (13) – thirty (30), fifteen (15) – fifty (50). Số -teen nhấn ở cuối: fif-TEEN. Số -ty nhấn ở đầu: FIF-ty. Đây là lỗi nghe hay gặp nhất." },
      { heading: "Đọc giá", body: "$12.99 đọc là 'twelve ninety-nine' hoặc 'twelve dollars ninety-nine'. 200,000 đồng: two hundred thousand dong." },
    ],
    examples: [
      { en: "How much is this bag? It's fifteen dollars.", vi: "Cái túi này bao nhiêu? 15 đô." },
      { en: "How much are these shoes? They're fifty dollars.", vi: "Đôi giày này bao nhiêu? 50 đô." },
    ],
    vocab: [
      { en: "price", vi: "giá" },
      { en: "cheap", vi: "rẻ" },
      { en: "expensive", vi: "đắt" },
      { en: "discount", vi: "giảm giá" },
    ],
    exercises: [
      { kind: "mcq", prompt: "How much ___ these headphones?", options: ["is", "are", "does"], answer: 1, explain: "headphones số nhiều → are." },
      { kind: "listen", audio: "This notebook is thirteen dollars.", prompt: "Cuốn sổ giá bao nhiêu?", options: ["$13", "$30", "$3"], answer: 0, explain: "thir-TEEN = 13." },
      { kind: "listen", audio: "The jacket is fifty dollars, but today there is a ten percent discount.", prompt: "Giá gốc của áo khoác?", options: ["$15", "$50", "$10"], answer: 1, explain: "FIF-ty = 50." },
      { kind: "listen", audio: "Two coffees and a cake. That's twelve ninety-nine, please.", prompt: "Tổng tiền?", options: ["$12.99", "$2.99", "$20.99"], answer: 0, explain: "twelve ninety-nine." },
      { kind: "fill", prompt: "It's not cheap. It's very ___. (đắt)", answers: ["expensive"], explain: "expensive." },
      { kind: "order", prompt: "Sắp xếp thành câu hỏi", words: ["is", "How", "much", "this"], answer: "How much is this", explain: "How much + is + this?" },
    ],
  },
];
