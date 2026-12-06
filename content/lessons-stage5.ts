import type { Lesson } from "./types.ts";

export const STAGE5: Lesson[] = [
  {
    id: "s5-u1-l1", stage: 5, unit: "Writing Task 2", title: "Bố cục bài nghị luận 4 đoạn", minutes: 18, skill: "writing",
    goal: "Viết Task 2 dạng 'To what extent do you agree' với bố cục rõ, đủ điểm Task Response 6.5+.",
    explain: [
      { heading: "Bốn đoạn", body: "1) Mở bài: viết lại đề (paraphrase) + nêu rõ quan điểm. 2) Thân bài 1: lý do chính + giải thích + ví dụ. 3) Thân bài 2: lý do thứ hai, hoặc nhượng bộ quan điểm ngược rồi phản bác. 4) Kết bài: nhắc lại quan điểm bằng từ khác, không thêm ý mới." },
      { heading: "Quan điểm phải nhất quán", body: "Lỗi hay gặp ở band 5.5–6: mở bài nói 'I agree', thân bài lại nghiêng về phía kia. Giám khảo chấm Task Response dựa nhiều vào việc quan điểm rõ và giữ đến cuối." },
      { heading: "Câu chủ đề", body: "Mỗi đoạn thân bài mở bằng một câu nêu ý chính (topic sentence). Ví dụ: 'The main reason I support remote work is that it saves employees a considerable amount of time.'" },
      { heading: "Paraphrase đề", body: "Đổi từ và cấu trúc, giữ nguyên nghĩa: 'Working from home is better for employees' → 'Remote work benefits staff more than office-based work'. Không chép nguyên đề." },
    ],
    examples: [
      { en: "It is often argued that remote work benefits both staff and employers. I largely agree with this view.", vi: "Người ta thường cho rằng làm từ xa có lợi cho cả nhân viên và chủ. Tôi phần lớn đồng ý." },
      { en: "Admittedly, working from home can make collaboration harder. However, video tools have largely solved this problem.", vi: "Phải thừa nhận làm ở nhà có thể khó phối hợp hơn. Tuy nhiên công cụ họp video phần lớn đã giải quyết vấn đề này." },
      { en: "In conclusion, I believe the advantages of remote work clearly outweigh its drawbacks.", vi: "Tóm lại, tôi tin rằng lợi ích của làm từ xa rõ ràng lớn hơn bất lợi." },
    ],
    vocab: [
      { en: "outweigh", vi: "lớn hơn, nặng hơn (lợi so với hại)" },
      { en: "admittedly", vi: "phải thừa nhận rằng" },
      { en: "drawback", vi: "bất lợi, nhược điểm" },
      { en: "largely agree", vi: "phần lớn đồng ý" },
      { en: "a considerable amount of", vi: "một lượng đáng kể" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Mở bài Task 2 cần có:", options: ["Chép nguyên đề + 3 ví dụ", "Viết lại đề + nêu rõ quan điểm", "Kể chuyện cá nhân dài"], answer: 1, explain: "Paraphrase + thesis statement." },
      { kind: "mcq", prompt: "Kết bài nên:", options: ["Thêm lý do mới mạnh nhất", "Nhắc lại quan điểm bằng từ khác", "Đặt câu hỏi cho người đọc"], answer: 1, explain: "Không thêm ý mới ở kết bài." },
      { kind: "mcq", prompt: "Paraphrase tốt nhất cho 'Children should learn a foreign language at primary school':", options: ["Children should learn a foreign language at primary school.", "Young pupils ought to study a second language from an early age.", "Language is important."], answer: 1, explain: "Đổi từ (pupils, second language) và cấu trúc, giữ nghĩa." },
      { kind: "fill", prompt: "The benefits clearly ___ the drawbacks. (lớn hơn)", answers: ["outweigh"], explain: "outweigh = lớn hơn, vượt trội." },
      { kind: "fill", prompt: "___, remote work can be lonely. However, ... (Phải thừa nhận)", answers: ["admittedly"], explain: "Admittedly dùng để nhượng bộ trước khi phản bác." },
      { kind: "mcq", prompt: "Lỗi làm mất điểm Task Response nhiều nhất:", options: ["Dùng từ nối", "Quan điểm không nhất quán giữa các đoạn", "Viết 4 đoạn"], answer: 1, explain: "Quan điểm phải rõ và giữ từ đầu đến cuối." },
      { kind: "order", prompt: "Sắp xếp thành câu chủ đề", words: ["main", "The", "is", "reason", "cost"], answer: "The main reason is cost", explain: "Câu chủ đề nêu thẳng ý chính của đoạn." },
    ],
  },
  {
    id: "s5-u1-l2", stage: 5, unit: "Writing Task 2", title: "Collocation học thuật theo chủ đề", minutes: 15, skill: "vocab",
    goal: "Dùng cụm từ đi đúng cặp cho các chủ đề hay ra: công việc, giáo dục, môi trường, công nghệ.",
    explain: [
      { heading: "Collocation là gì?", body: "Những từ hay đi với nhau tự nhiên: 'make a decision' (không phải 'do a decision'), 'heavy traffic' (không phải 'big traffic'). Lexical Resource band 7 yêu cầu dùng collocation chính xác, không chỉ từ khó." },
      { heading: "Học theo cụm", body: "Học cả cụm thay vì từ đơn: 'tackle a problem', 'pose a threat', 'raise awareness', 'bridge the gap', 'have a detrimental effect on'." },
      { heading: "Tránh từ 'to tát' sai ngữ cảnh", body: "Dùng từ đơn giản đúng còn hơn từ khó sai. 'The government should solve this problem' vẫn tốt hơn 'The government should eradicate this predicament'." },
    ],
    examples: [
      { en: "Governments should take measures to tackle air pollution.", vi: "Chính phủ nên có biện pháp giải quyết ô nhiễm không khí." },
      { en: "Social media can raise awareness of environmental issues.", vi: "Mạng xã hội có thể nâng cao nhận thức về vấn đề môi trường." },
      { en: "Excessive screen time may have a detrimental effect on children's sleep.", vi: "Dùng màn hình quá nhiều có thể gây hại cho giấc ngủ của trẻ." },
    ],
    vocab: [
      { en: "tackle a problem", vi: "giải quyết vấn đề" },
      { en: "raise awareness", vi: "nâng cao nhận thức" },
      { en: "pose a threat to", vi: "gây ra mối đe dọa cho" },
      { en: "have a detrimental effect on", vi: "có tác động có hại tới" },
      { en: "bridge the gap", vi: "thu hẹp khoảng cách" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Governments must ___ measures to reduce traffic.", options: ["do", "take", "make up"], answer: 1, explain: "take measures." },
      { kind: "mcq", prompt: "Climate change ___ a serious threat to coastal cities.", options: ["poses", "does", "gives"], answer: 0, explain: "pose a threat." },
      { kind: "mcq", prompt: "Campaigns can ___ awareness of mental health.", options: ["rise", "raise", "arise"], answer: 1, explain: "raise (ngoại động từ) awareness. rise là nội động từ." },
      { kind: "fill", prompt: "Online courses can help bridge the ___ between rural and urban students.", answers: ["gap"], explain: "bridge the gap." },
      { kind: "fill", prompt: "Lack of sleep has a ___ effect on performance. (có hại, bắt đầu bằng d)", answers: ["detrimental"], explain: "a detrimental effect on." },
      { kind: "mcq", prompt: "Câu nào tự nhiên nhất?", options: ["There is big traffic in Hanoi.", "There is heavy traffic in Hanoi.", "There is strong traffic in Hanoi."], answer: 1, explain: "heavy traffic." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["tackle", "We", "must", "issue", "this"], answer: "We must tackle this issue", explain: "tackle an issue / a problem." },
    ],
  },
  {
    id: "s5-u2-l1", stage: 5, unit: "Reading và Listening", title: "Matching Headings: tìm ý chính đoạn văn", minutes: 15, skill: "reading",
    goal: "Chọn đúng tiêu đề cho đoạn văn bằng cách tìm ý chính, không bắt từ khóa.",
    explain: [
      { heading: "Bẫy trùng từ", body: "Tiêu đề có từ giống hệt trong đoạn thường là BẪY. Đề thi cố tình đặt một chi tiết nhỏ của đoạn vào tiêu đề sai." },
      { heading: "Cách làm", body: "Đọc câu đầu và câu cuối của đoạn, hỏi 'Cả đoạn này nói về điều gì?' rồi tóm lại bằng 5–7 từ của mình. Sau đó mới so với danh sách tiêu đề." },
      { heading: "Làm đoạn dễ trước", body: "Đoạn ngắn hoặc ý rõ làm trước để loại bớt tiêu đề. Tiêu đề thường nhiều hơn số đoạn." },
    ],
    examples: [
      { en: "Paragraph: 'Early cars were expensive... Ford's assembly line cut costs... By 1920, millions could afford one.' → Heading: How cars became affordable", vi: "Ý chính: ô tô trở nên rẻ, không phải 'Lịch sử Ford'." },
    ],
    vocab: [
      { en: "main idea", vi: "ý chính" },
      { en: "supporting detail", vi: "chi tiết bổ trợ" },
      { en: "affordable", vi: "giá phải chăng" },
      { en: "distractor", vi: "phương án gây nhiễu" },
      { en: "summarise", vi: "tóm tắt" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Đoạn: 'Bees pollinate a third of our crops. Without them, food prices would rise sharply and many fruits would disappear from shops.' Tiêu đề đúng:", options: ["The price of fruit", "Why bees matter for food supply", "How bees make honey"], answer: 1, explain: "Ý chính: vai trò của ong với nguồn thực phẩm. 'price of fruit' chỉ là chi tiết." },
      { kind: "mcq", prompt: "Đoạn: 'Many cities introduced bike-sharing in the 2010s. Usage was low at first because of poor bike lanes, but numbers grew once safe routes were built.' Tiêu đề đúng:", options: ["The invention of the bicycle", "Infrastructure as the key to bike-sharing success", "Why people dislike cycling"], answer: 1, explain: "Ý chính: có làn đường an toàn thì mới thành công." },
      { kind: "mcq", prompt: "Tiêu đề chứa từ giống hệt trong đoạn thường:", options: ["Luôn đúng", "Hay là bẫy", "Không liên quan"], answer: 1, explain: "Đề hay dùng chi tiết nhỏ làm phương án nhiễu." },
      { kind: "mcq", prompt: "Đọc phần nào trước để tìm ý chính?", options: ["Chỉ các con số", "Câu đầu và câu cuối của đoạn", "Từ dài nhất"], answer: 1, explain: "Câu chủ đề thường ở đầu, kết luận ở cuối." },
      { kind: "fill", prompt: "Wrong options designed to confuse you are called ___.", answers: ["distractors", "distractor"], explain: "distractor = phương án gây nhiễu." },
      { kind: "mcq", prompt: "Đoạn: 'Remote workers report higher satisfaction. However, studies show they are less likely to be promoted, partly because managers notice them less.' Tiêu đề đúng:", options: ["A hidden career cost of remote work", "Why remote workers are happy", "How managers are promoted"], answer: 0, explain: "Trọng tâm nằm sau 'However': thiệt thòi về thăng tiến." },
    ],
  },
  {
    id: "s5-u2-l2", stage: 5, unit: "Speaking", title: "Speaking Part 2: nói 2 phút không bí ý", minutes: 15, skill: "speaking",
    goal: "Dùng 1 phút chuẩn bị để lập dàn ý và nói đủ 2 phút mạch lạc.",
    explain: [
      { heading: "Thẻ đề", body: "Part 2 cho một thẻ đề, ví dụ 'Describe a skill you learned at work. You should say: what it was, how you learned it, how often you use it, and explain why it is useful.' Bạn có 1 phút ghi chú rồi nói 1–2 phút." },
      { heading: "Dàn ý 1 phút", body: "Ghi 4 dòng theo 4 gạch đầu dòng, mỗi dòng 2–3 từ khóa (không viết câu). Thêm một câu chuyện nhỏ có thời gian, địa điểm cụ thể, vì câu chuyện giúp nói dài tự nhiên." },
      { heading: "Mở và nối", body: "Mở: 'I'd like to talk about...' Chuyển ý: 'As for how I learned it...', 'What I like most is...'. Hết ý sớm thì nói về cảm xúc hoặc so sánh trước và sau." },
      { heading: "Thì động từ", body: "Đề hỏi việc đã qua thì dùng quá khứ đơn cho câu chuyện, hiện tại hoàn thành cho kết quả tới nay: 'Since then, I've used it almost every day.'" },
    ],
    examples: [
      { en: "I'd like to talk about a skill I picked up at work, which is presenting data clearly.", vi: "Mình muốn nói về một kỹ năng học được ở chỗ làm, đó là trình bày số liệu rõ ràng." },
      { en: "As for how I learned it, my manager asked me to present our quarterly results, and I was terrified.", vi: "Về cách mình học, sếp bảo mình trình bày kết quả quý, và mình rất sợ." },
      { en: "Since then, I've used it almost every week.", vi: "Từ đó tới nay, gần như tuần nào mình cũng dùng." },
    ],
    vocab: [
      { en: "pick up (a skill)", vi: "học được (một cách tự nhiên)" },
      { en: "as for", vi: "còn về" },
      { en: "terrified", vi: "rất sợ" },
      { en: "since then", vi: "từ đó tới nay" },
      { en: "cue card", vi: "thẻ đề (Part 2)" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Trong 1 phút chuẩn bị, nên:", options: ["Viết cả bài ra giấy", "Ghi từ khóa theo các gạch đầu dòng", "Ngồi im suy nghĩ"], answer: 1, explain: "Từ khóa giúp nhớ ý mà không đọc lại văn viết." },
      { kind: "mcq", prompt: "Hết ý khi mới nói 1 phút, cách tốt nhất:", options: ["Dừng lại", "Nói về cảm xúc, so sánh trước và sau", "Nhắc lại câu đầu"], answer: 1, explain: "Mở rộng bằng cảm xúc và so sánh." },
      { kind: "fill", prompt: "___ then, I've used it every week. (từ đó tới nay)", answers: ["since"], explain: "Since then + hiện tại hoàn thành." },
      { kind: "mcq", prompt: "Kể câu chuyện đã qua nên dùng:", options: ["Hiện tại đơn", "Quá khứ đơn", "Tương lai"], answer: 1, explain: "Quá khứ đơn cho sự việc đã xảy ra." },
      { kind: "order", prompt: "Sắp xếp thành câu mở bài", words: ["like", "I'd", "talk", "to", "about"], answer: "I'd like to talk about", explain: "Câu mở Part 2 tự nhiên." },
      { kind: "listen", audio: "As for how I learned it, I watched a few online courses, but honestly, I learned most of it by making mistakes in real meetings.", prompt: "Người nói học kỹ năng chủ yếu bằng cách nào?", options: ["Khóa học online", "Mắc lỗi trong các cuộc họp thật", "Sếp dạy"], answer: 1, explain: "I learned most of it by making mistakes in real meetings." },
    ],
  },
];
