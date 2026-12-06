import type { Lesson } from "./types.ts";

// Đợt 6: thêm một bài cho mỗi chặng 0–7, nghiêng về Nghe.
export const EXTRA2: Lesson[] = [
  {
    id: "s0-u3-l2", stage: 0, unit: "Thời gian", title: "Của ai? my / your và 's", minutes: 10, skill: "grammar",
    goal: "Nói đồ vật, người là của ai: my laptop, Lan's desk, our team.",
    explain: [
      { heading: "Tính từ sở hữu", body: "I → my, you → your, he → his, she → her, we → our, they → their, it → its. Đứng trước danh từ: my phone, her manager." },
      { heading: "'s cho người", body: "Tên + 's: Lan's desk (bàn của Lan), the manager's office. Danh từ số nhiều có s: the students' room (chỉ thêm ')." },
      { heading: "Đừng nhầm its và it's", body: "its = của nó (The company changed its logo). it's = it is (It's late)." },
    ],
    examples: [
      { en: "This is my laptop and that is your phone.", vi: "Đây là laptop của tôi và kia là điện thoại của bạn." },
      { en: "Lan's desk is next to the window.", vi: "Bàn của Lan ở cạnh cửa sổ." },
      { en: "Our team has a meeting every Monday.", vi: "Nhóm chúng tôi họp mỗi thứ Hai." },
    ],
    vocab: [
      { en: "desk", vi: "bàn làm việc" },
      { en: "colleague", vi: "đồng nghiệp" },
      { en: "manager", vi: "quản lý" },
      { en: "team", vi: "nhóm" },
    ],
    exercises: [
      { kind: "mcq", prompt: "She is my colleague. ___ name is Hoa.", options: ["His", "Her", "Their"], answer: 1, explain: "she → her." },
      { kind: "mcq", prompt: "We love ___ office.", options: ["our", "us", "we"], answer: 0, explain: "we → our." },
      { kind: "fill", prompt: "Bàn của Nam: Nam___ desk", answers: ["'s", "’s"], explain: "Tên + 's." },
      { kind: "mcq", prompt: "The company changed ___ logo.", options: ["it's", "its", "it"], answer: 1, explain: "its = của nó." },
      { kind: "listen", audio: "This is Minh's laptop. My laptop is on the table.", prompt: "Laptop trên bàn là của ai?", options: ["Của Minh", "Của người nói", "Của quản lý"], answer: 1, explain: "My laptop is on the table." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["is", "This", "desk", "my"], answer: "This is my desk", explain: "my + danh từ." },
    ],
  },
  {
    id: "s1-u3-l2", stage: 1, unit: "Gọi điện", title: "Chỉ đường trong tòa nhà: next to, opposite, on the second floor", minutes: 12, skill: "listening",
    goal: "Hỏi và nghe chỉ đường tới phòng họp, nhà vệ sinh, thang máy.",
    explain: [
      { heading: "Hỏi đường lịch sự", body: "'Excuse me, where is the meeting room?' / 'Could you tell me how to get to the lift?'" },
      { heading: "Vị trí", body: "next to (cạnh), opposite (đối diện), between A and B (giữa), at the end of the corridor (cuối hành lang), on the left/right (bên trái/phải)." },
      { heading: "Tầng", body: "on the ground floor (tầng trệt, Anh), on the first floor (tầng 1, tức tầng 2 kiểu Việt Nam theo cách Anh), on the second floor... Trong bài nghe IELTS hay dùng cách gọi kiểu Anh." },
    ],
    examples: [
      { en: "The meeting room is on the second floor, opposite the lift.", vi: "Phòng họp ở tầng hai, đối diện thang máy." },
      { en: "Go straight and turn left at the end of the corridor.", vi: "Đi thẳng và rẽ trái ở cuối hành lang." },
    ],
    vocab: [
      { en: "opposite", vi: "đối diện" },
      { en: "corridor", vi: "hành lang" },
      { en: "lift / elevator", vi: "thang máy (Anh / Mỹ)" },
      { en: "ground floor", vi: "tầng trệt" },
      { en: "turn left", vi: "rẽ trái" },
    ],
    exercises: [
      { kind: "mcq", prompt: "'opposite' nghĩa là:", options: ["cạnh", "đối diện", "phía sau"], answer: 1, explain: "opposite = đối diện." },
      { kind: "listen", audio: "The toilets are on the ground floor, next to the reception desk.", prompt: "Nhà vệ sinh ở đâu?", options: ["Tầng trệt, cạnh lễ tân", "Tầng hai, đối diện thang máy", "Cuối hành lang"], answer: 0, explain: "ground floor, next to the reception desk." },
      { kind: "listen", audio: "Take the lift to the third floor. Room 305 is at the end of the corridor, on your right.", prompt: "Phòng 305 ở đâu?", options: ["Tầng 3, cuối hành lang, bên phải", "Tầng 5, bên trái", "Tầng 3, cạnh thang máy"], answer: 0, explain: "third floor... end of the corridor, on your right." },
      { kind: "fill", prompt: "Excuse me, ___ is the meeting room? (ở đâu)", answers: ["where"], explain: "where is...?" },
      { kind: "mcq", prompt: "The kitchen is ___ the lift and the stairs.", options: ["between", "opposite", "on"], answer: 0, explain: "between A and B." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["left", "Turn", "the", "at", "end"], answer: "Turn left at the end", explain: "Turn left at the end (of the corridor)." },
    ],
  },
  {
    id: "s2-u3-l1", stage: 2, unit: "Kế hoạch", title: "Nói về tương lai: will, be going to, hiện tại tiếp diễn", minutes: 13, skill: "grammar",
    goal: "Chọn đúng cách nói tương lai khi hứa, khi có kế hoạch và khi đã có lịch hẹn.",
    explain: [
      { heading: "will: quyết định ngay, lời hứa", body: "'The phone's ringing. I'll answer it.' / 'I'll send it tonight.'" },
      { heading: "be going to: kế hoạch đã định", body: "'We're going to launch the app in May.' Cũng dùng để dự đoán có căn cứ: 'Look at the sky, it's going to rain.'" },
      { heading: "Hiện tại tiếp diễn: lịch hẹn cố định", body: "'I'm meeting the client at 3 tomorrow.' (đã hẹn giờ, có người kia biết)." },
    ],
    examples: [
      { en: "Don't worry, I'll fix it now.", vi: "Đừng lo, tôi sẽ sửa ngay." },
      { en: "We're going to hire two new designers.", vi: "Chúng tôi định tuyển thêm hai nhà thiết kế." },
      { en: "I'm flying to Da Nang on Friday.", vi: "Thứ Sáu tôi bay đi Đà Nẵng (đã đặt vé)." },
    ],
    vocab: [
      { en: "launch", vi: "ra mắt" },
      { en: "hire", vi: "tuyển" },
      { en: "plan", vi: "kế hoạch" },
      { en: "appointment", vi: "cuộc hẹn" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Điện thoại reo: 'I ___ get it.'", options: ["will", "am going to", "am getting"], answer: 0, explain: "Quyết định ngay lúc nói → will." },
      { kind: "mcq", prompt: "Kế hoạch từ tháng trước: 'We ___ open a new office.'", options: ["will", "are going to", "open"], answer: 1, explain: "Kế hoạch đã định → be going to." },
      { kind: "mcq", prompt: "Đã hẹn: 'I ___ the dentist at 4 tomorrow.'", options: ["see", "am seeing", "will see maybe"], answer: 1, explain: "Lịch hẹn cố định → hiện tại tiếp diễn." },
      { kind: "fill", prompt: "I promise I ___ be late again. (sẽ không, viết tắt)", answers: ["won't", "will not"], explain: "won't = will not." },
      { kind: "listen", audio: "We're going to move to a bigger office in September, so I'm meeting the landlord next Tuesday.", prompt: "Khi nào chuyển văn phòng?", options: ["Thứ Ba tới", "Tháng Chín", "Năm sau"], answer: 1, explain: "move... in September." },
      { kind: "order", prompt: "Sắp xếp thành câu đúng", words: ["send", "I'll", "tonight", "it"], answer: "I'll send it tonight", explain: "Lời hứa → will." },
    ],
  },
  {
    id: "s3-u3-l2", stage: 3, unit: "Báo cáo lại", title: "Nghe cuộc họp: ý chính, quyết định và việc cần làm", minutes: 14, skill: "listening",
    goal: "Nghe một đoạn họp ngắn và ghi lại được: đã quyết định gì, ai làm việc gì, hạn khi nào.",
    explain: [
      { heading: "Từ báo hiệu quyết định", body: "'So we've agreed to...', 'Let's go with...', 'The decision is...'. Nghe thấy là ghi ngay." },
      { heading: "Việc cần làm (action points)", body: "Mẫu: '[Người] will [việc] by [hạn]'. 'Hoa will update the budget by Friday.' / 'Can you take care of the slides?'" },
      { heading: "Nghe ý, đừng nghe từng chữ", body: "Trong họp người ta nói vòng, sửa ý, ngắt lời nhau. Tập trung vào: Ai? Làm gì? Khi nào? Bỏ qua phần lặp và từ đệm (you know, I mean)." },
    ],
    examples: [
      { en: "So we've agreed to delay the launch until June.", vi: "Vậy chúng ta thống nhất lùi ra mắt tới tháng Sáu." },
      { en: "Minh will contact the supplier by Wednesday.", vi: "Minh sẽ liên hệ nhà cung cấp trước thứ Tư." },
    ],
    vocab: [
      { en: "action point", vi: "việc cần làm sau họp" },
      { en: "agree to", vi: "thống nhất làm gì" },
      { en: "take care of", vi: "phụ trách, lo việc" },
      { en: "supplier", vi: "nhà cung cấp" },
      { en: "delay", vi: "lùi, trì hoãn" },
    ],
    exercises: [
      { kind: "listen", audio: "OK, so we've agreed to delay the launch until June, because the testing isn't finished yet.", prompt: "Quyết định là gì?", options: ["Ra mắt ngay", "Lùi ra mắt tới tháng Sáu", "Hủy dự án"], answer: 1, explain: "delay the launch until June." },
      { kind: "listen", audio: "Hoa, can you update the budget by Friday? And Minh, please contact the supplier before Wednesday.", prompt: "Minh phải làm gì?", options: ["Cập nhật ngân sách", "Liên hệ nhà cung cấp trước thứ Tư", "Làm slide"], answer: 1, explain: "Minh, please contact the supplier before Wednesday." },
      { kind: "listen", audio: "I think, you know, the main problem, I mean the real problem, is that customers don't understand the price.", prompt: "Vấn đề chính là gì?", options: ["Khách không hiểu giá", "Sản phẩm lỗi", "Thiếu nhân viên"], answer: 0, explain: "customers don't understand the price." },
      { kind: "mcq", prompt: "Một action point đầy đủ cần:", options: ["Ai, làm gì, hạn khi nào", "Chỉ tên dự án", "Ý kiến cá nhân"], answer: 0, explain: "Who, what, when." },
      { kind: "fill", prompt: "Can you take ___ of the slides? (phụ trách)", answers: ["care"], explain: "take care of." },
      { kind: "listen", audio: "Let's go with the second design. Lan will send the final version to the client on Monday.", prompt: "Lan gửi bản cuối khi nào?", options: ["Hôm nay", "Thứ Hai", "Thứ Sáu"], answer: 1, explain: "on Monday." },
    ],
  },
  {
    id: "s4-u3-l2", stage: 4, unit: "Listening", title: "Listening Part 2–3: trắc nghiệm và phương án gây nhiễu", minutes: 15, skill: "listening",
    goal: "Loại đúng phương án bị nhắc tới nhưng bị bác bỏ, chọn phương án được xác nhận.",
    explain: [
      { heading: "Cả 3 phương án đều được nhắc", body: "Trong trắc nghiệm IELTS, người nói thường nhắc cả A, B, C. Hai cái bị loại bằng 'but', 'actually', 'not anymore', 'that was the old plan'. Đáp án là cái được xác nhận cuối cùng." },
      { heading: "Đáp án đã được diễn đạt lại", body: "Phương án đúng hiếm khi dùng đúng từ trong bài. 'It's too expensive' trong bài có thể thành 'cost' trong đề." },
      { heading: "Đọc trước, gạch từ khóa", body: "Có khoảng 30 giây đọc trước mỗi phần. Gạch chân từ khóa của câu hỏi và điểm khác nhau giữa các phương án." },
    ],
    examples: [
      { en: "We thought about the park, but it's too far, so we chose the beach instead.", vi: "Đáp án: bãi biển. Công viên bị loại bằng 'but'." },
    ],
    vocab: [
      { en: "distractor", vi: "phương án gây nhiễu" },
      { en: "instead", vi: "thay vào đó" },
      { en: "originally", vi: "ban đầu" },
      { en: "in the end", vi: "cuối cùng" },
    ],
    exercises: [
      { kind: "listen", audio: "We originally planned to hold the event in the hotel, but it was fully booked, so in the end we chose the university hall.", prompt: "Sự kiện tổ chức ở đâu?", options: ["Khách sạn", "Hội trường đại học", "Công viên"], answer: 1, explain: "in the end we chose the university hall." },
      { kind: "listen", audio: "The tour used to start at nine, but from this month it starts at half past nine, and it finishes at noon.", prompt: "Tour bắt đầu lúc mấy giờ?", options: ["9:00", "9:30", "12:00"], answer: 1, explain: "from this month it starts at half past nine." },
      { kind: "listen", audio: "Most students said the library was too noisy. Price wasn't really a problem, and the location is fine.", prompt: "Sinh viên phàn nàn điều gì?", options: ["Giá", "Tiếng ồn", "Vị trí"], answer: 1, explain: "too noisy." },
      { kind: "listen", audio: "I was going to write about solar energy, but my tutor said wind power had more recent data, so that's what I'm doing.", prompt: "Người nói viết về gì?", options: ["Năng lượng mặt trời", "Năng lượng gió", "Thủy điện"], answer: 1, explain: "wind power... that's what I'm doing." },
      { kind: "mcq", prompt: "Từ thường báo hiệu một phương án bị loại:", options: ["but", "and", "also"], answer: 0, explain: "but, actually, not anymore." },
      { kind: "fill", prompt: "We chose the beach ___. (thay vào đó)", answers: ["instead"], explain: "instead." },
    ],
  },
  {
    id: "s5-u3-l2", stage: 5, unit: "Speaking", title: "Phát âm cho band 6.5+: đuôi -s, -ed và nối âm", minutes: 14, skill: "speaking",
    goal: "Đọc đúng âm cuối -s, -ed và nối âm tự nhiên, hai lỗi khiến người Việt mất điểm Pronunciation.",
    explain: [
      { heading: "Đuôi -ed có 3 cách đọc", body: "/t/ sau âm vô thanh (worked, stopped). /d/ sau âm hữu thanh (played, called). /ɪd/ sau t, d (wanted, needed). Lỗi hay gặp: bỏ hẳn âm cuối, 'I work yesterday'." },
      { heading: "Đuôi -s/-es", body: "/s/ (books, works), /z/ (calls, plays), /ɪz/ (offices, changes). Đừng nuốt âm: 'two meeting' sai, 'two meetings' đúng." },
      { heading: "Nối âm", body: "Phụ âm cuối nối với nguyên âm đầu từ sau: 'pick it up' đọc như 'pi-ki-tup', 'an apple' như 'a-napple'. Nối âm giúp nói trôi chảy hơn và nghe hiểu tốt hơn." },
    ],
    examples: [
      { en: "I worked on it and finished it last night.", vi: "Đọc: worked /t/, finished /t/, nối 'worked on it'." },
      { en: "She needed two more weeks.", vi: "needed /ɪd/, weeks /s/." },
      { en: "Can you pick it up at eight?", vi: "Nối: pi-ki-tup, a-teight." },
    ],
    vocab: [
      { en: "final sound", vi: "âm cuối" },
      { en: "linking", vi: "nối âm" },
      { en: "voiced / voiceless", vi: "hữu thanh / vô thanh" },
      { en: "stress", vi: "trọng âm" },
    ],
    exercises: [
      { kind: "mcq", prompt: "'wanted' đọc đuôi là:", options: ["/t/", "/d/", "/ɪd/"], answer: 2, explain: "Sau t, d → /ɪd/." },
      { kind: "mcq", prompt: "'stopped' đọc đuôi là:", options: ["/t/", "/d/", "/ɪd/"], answer: 0, explain: "p vô thanh → /t/." },
      { kind: "mcq", prompt: "'changes' đọc đuôi là:", options: ["/s/", "/z/", "/ɪz/"], answer: 2, explain: "Sau âm /dʒ/ → /ɪz/." },
      { kind: "listen", audio: "I called the client and asked about the delay.", prompt: "Người nói dùng thì nào?", options: ["Hiện tại", "Quá khứ", "Tương lai"], answer: 1, explain: "called, asked: nghe âm cuối /d/, /t/." },
      { kind: "listen", audio: "She works in two offices.", prompt: "Cô ấy làm ở mấy văn phòng?", options: ["Một", "Hai", "Không rõ"], answer: 1, explain: "two offices /ɪz/." },
      { kind: "mcq", prompt: "'pick it up' nối âm đọc gần như:", options: ["pick / it / up (tách rời)", "pi-ki-tup", "pick-up-it"], answer: 1, explain: "Phụ âm cuối nối với nguyên âm sau." },
    ],
  },
  {
    id: "s6-u3-l2", stage: 6, unit: "Reading nâng cao", title: "Reading: Summary và Sentence completion với giới hạn từ", minutes: 15, skill: "reading",
    goal: "Điền tóm tắt đúng ngữ pháp, đúng số từ và đúng chính tả để không mất điểm oan.",
    explain: [
      { heading: "Đọc kỹ giới hạn", body: "'NO MORE THAN TWO WORDS' = tối đa 2 từ. 'ONE WORD ONLY' = đúng 1 từ. Viết thừa một từ là sai cả câu dù ý đúng." },
      { heading: "Đoán loại từ trước", body: "Nhìn câu tóm tắt: sau 'the' cần danh từ; sau 'is very' cần tính từ; sau 'to' có thể là động từ. Sai loại từ thì chắc chắn sai." },
      { heading: "Lấy nguyên từ trong bài", body: "Đáp án là từ có trong bài, viết đúng chính tả như bài. Không đổi dạng từ (bài viết 'erosion' thì không viết 'eroded')." },
      { heading: "Có danh sách từ cho sẵn", body: "Một số đề cho sẵn danh sách A–H. Khi đó đáp án thường là từ đồng nghĩa với bài, không phải từ trùng." },
    ],
    examples: [
      { en: "Bài: 'roofs are covered with plants' → Tóm tắt: 'Roofs are covered with ___' (ONE WORD) → plants", vi: "Danh từ, 1 từ, lấy nguyên trong bài." },
    ],
    vocab: [
      { en: "word limit", vi: "giới hạn số từ" },
      { en: "summary", vi: "đoạn tóm tắt" },
      { en: "part of speech", vi: "loại từ" },
      { en: "spelling", vi: "chính tả" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Giới hạn 'ONE WORD ONLY'. Đáp án nào hợp lệ?", options: ["the farmers", "farmers", "local farmers"], answer: 1, explain: "Đúng 1 từ." },
      { kind: "mcq", prompt: "'The project was very ___.' Chỗ trống cần:", options: ["Danh từ", "Tính từ", "Động từ"], answer: 1, explain: "Sau very → tính từ." },
      { kind: "fill", prompt: "Bài: 'Bees can recognise human faces.' Tóm tắt: 'Bees are able to recognise human ___.' (ONE WORD)", answers: ["faces"], explain: "Lấy nguyên từ trong bài." },
      { kind: "fill", prompt: "Bài: 'The main cause is soil erosion.' Tóm tắt: 'The main cause is soil ___.' (ONE WORD)", answers: ["erosion"], explain: "Không đổi dạng từ." },
      { kind: "mcq", prompt: "Bài: 'the project cost far more than expected'. Tóm tắt có danh sách từ: 'The project was ___.' Chọn:", options: ["A. cheap", "B. expensive", "C. late"], answer: 1, explain: "Danh sách cho sẵn: chọn từ đồng nghĩa (cost more → expensive)." },
      { kind: "mcq", prompt: "Viết sai chính tả từ đúng ý thì:", options: ["Vẫn được điểm", "Bị tính sai", "Được nửa điểm"], answer: 1, explain: "Sai chính tả = sai." },
    ],
  },
  {
    id: "s7-u3-l2", stage: 7, unit: "Chiến thuật thi", title: "Task 2 band 8: phát triển ý sâu bằng chuỗi lập luận", minutes: 18, skill: "writing",
    goal: "Biến một ý chung chung thành đoạn lập luận sâu: ý chính → cơ chế → hệ quả → ví dụ cụ thể.",
    explain: [
      { heading: "Band 7 và band 8 khác nhau ở độ sâu", body: "Band 7: 'presents, extends and supports main ideas'. Band 8: 'sufficiently develops the issue with relevant, extended and supported ideas'. Một ý được phát triển sâu tốt hơn ba ý nông." },
      { heading: "Chuỗi lập luận", body: "Ý chính (claim) → vì sao, theo cơ chế nào (because/as) → điều đó dẫn tới gì (this means/as a result) → ví dụ cụ thể có chi tiết. Mỗi bước là một câu." },
      { heading: "Ví dụ cụ thể, không bịa số liệu", body: "Ví dụ tốt: một tình huống cụ thể, có người, địa điểm, kết quả. Tránh số liệu bịa kiểu '99% of people agree'. Có thể dùng 'For instance, in many Vietnamese cities...'." },
      { heading: "Tránh liệt kê", body: "Một đoạn thân bài band 8 thường chỉ có 1–2 ý chính, không phải 4–5 ý mỗi ý một câu." },
    ],
    examples: [
      { en: "Claim: Remote work can widen inequality.", vi: "Ý chính." },
      { en: "This is because only office-based staff, who are often better paid, can work from home.", vi: "Cơ chế." },
      { en: "As a result, factory and service workers continue to bear commuting costs that their colleagues avoid.", vi: "Hệ quả." },
      { en: "In Ho Chi Minh City, for instance, a garment worker may spend two hours a day commuting while a manager at the same firm works from home.", vi: "Ví dụ cụ thể." },
    ],
    vocab: [
      { en: "widen inequality", vi: "làm tăng bất bình đẳng" },
      { en: "bear the cost", vi: "gánh chi phí" },
      { en: "underlying cause", vi: "nguyên nhân gốc" },
      { en: "knock-on effect", vi: "hiệu ứng dây chuyền" },
    ],
    exercises: [
      { kind: "mcq", prompt: "Đoạn thân bài band 8 thường có:", options: ["5 ý, mỗi ý 1 câu", "1–2 ý được phát triển sâu", "Chỉ ví dụ"], answer: 1, explain: "Độ sâu quan trọng hơn số lượng." },
      { kind: "mcq", prompt: "Thứ tự chuỗi lập luận:", options: ["Ví dụ → ý chính → hệ quả", "Ý chính → cơ chế → hệ quả → ví dụ", "Hệ quả → kết luận"], answer: 1, explain: "claim → mechanism → consequence → example." },
      { kind: "mcq", prompt: "Ví dụ nào tốt nhất?", options: ["99% of people agree with this.", "For instance, a garment worker in Ho Chi Minh City may spend two hours a day commuting.", "Everyone knows this is true."], answer: 1, explain: "Cụ thể, hợp lý, không bịa số liệu." },
      { kind: "fill", prompt: "As a ___, workers bear higher costs. (kết quả là)", answers: ["result"], explain: "As a result." },
      { kind: "fill", prompt: "Rising rents have a knock-___ effect on small shops. (dây chuyền)", answers: ["on"], explain: "knock-on effect." },
      { kind: "order", prompt: "Sắp xếp thành câu", words: ["because", "This", "is"], answer: "This is because", explain: "Mở câu giải thích cơ chế." },
    ],
  },
];
