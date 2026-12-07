// Hội thoại nhập vai: đối phương nói một câu (có audio), người học chọn câu đáp.
// Mỗi lựa chọn có mức: best (tự nhiên, đúng mực), ok (hiểu được nhưng chưa khéo), bad (sai nghĩa hoặc thiếu lịch sự).
// Lựa chọn nào cũng có góp ý tiếng Việt ngắn để học ngay lúc sai (phản hồi tức thì).
export type RoleplayChoice = { text: string; level: "best" | "ok" | "bad"; feedback: string };
export type RoleplayStep = { say: string; choices: RoleplayChoice[] };
export type Roleplay = {
  id: string; stage: number; icon: string; title: string; titleVi: string;
  partner: string; // tên và vai của đối phương, hiển thị
  setting: string; // bối cảnh tiếng Việt
  steps: RoleplayStep[];
  ending: string; // câu kết của đối phương
};

const b = (text: string, feedback: string): RoleplayChoice => ({ text, level: "best", feedback });
const o = (text: string, feedback: string): RoleplayChoice => ({ text, level: "ok", feedback });
const x = (text: string, feedback: string): RoleplayChoice => ({ text, level: "bad", feedback });

export const ROLEPLAYS: Roleplay[] = [
  {
    id: "rp-first-day", stage: 1, icon: "👋", title: "First day at work", titleVi: "Ngày đầu đi làm",
    partner: "Anna, trưởng nhóm", setting: "Bạn vừa vào công ty mới. Trưởng nhóm Anna ra đón bạn ở quầy lễ tân.",
    steps: [
      { say: "Hi, you must be the new designer. I'm Anna, the team leader.", choices: [
        b("Hi Anna, nice to meet you. I'm Linh.", "Chào, nói tên mình, dùng nice to meet you: chuẩn cho lần gặp đầu."),
        o("Yes. I am Linh.", "Đúng nhưng hơi cộc. Thêm Nice to meet you cho thân thiện."),
        x("Nice to meet you too.", "Chỉ nói 'too' khi người kia đã nói nice to meet you trước."),
      ] },
      { say: "Welcome to the team! How was your journey this morning?", choices: [
        b("Not bad, thanks. The traffic was quite light today.", "Trả lời ngắn, tích cực, thêm một chi tiết: small talk rất tự nhiên."),
        o("Good.", "Hiểu được nhưng cụt. Thêm một chi tiết để câu chuyện tiếp tục."),
        x("I go to work by motorbike every day.", "Câu đúng ngữ pháp nhưng không trả lời câu hỏi về sáng nay."),
      ] },
      { say: "Great. Let me show you your desk. It's next to the window.", choices: [
        b("Perfect, thank you. Should I set up my laptop first?", "Cảm ơn và chủ động hỏi việc tiếp theo: gây ấn tượng tốt."),
        o("OK.", "Được, nhưng thêm thank you sẽ lịch sự hơn."),
        x("Where is the window?", "Câu hỏi thừa, Anna vừa nói sẽ dẫn bạn tới."),
      ] },
      { say: "Yes, please. IT will give you a password at ten. Do you have any questions?", choices: [
        b("Just one: what time do we usually have lunch?", "Hỏi câu thực tế, ngắn gọn. Just one báo trước bạn chỉ hỏi một câu."),
        o("No.", "Trả lời được, nhưng ngày đầu nên hỏi một câu để thể hiện quan tâm."),
        x("What is your salary?", "Không hỏi lương người khác, nhất là trưởng nhóm, trong công việc."),
      ] },
    ],
    ending: "We usually go at twelve. I'll introduce you to everyone then. Welcome aboard!",
  },
  {
    id: "rp-late", stage: 2, icon: "⏰", title: "Running late", titleVi: "Gọi báo đến muộn",
    partner: "Mr Brown, quản lý", setting: "Bạn bị tắc đường và sẽ đến muộn buổi họp 9 giờ. Bạn gọi cho quản lý.",
    steps: [
      { say: "Hello, David Brown speaking.", choices: [
        b("Hi David, it's Nam. I'm afraid I'm running late this morning.", "Giới thiệu mình rồi báo tin ngay. I'm afraid làm câu mềm hơn."),
        o("Hello, this is Nam. I will be late.", "Rõ ý, nhưng 'I will be late' hơi cứng. Thử I'm running late."),
        x("Who is this?", "Bạn là người gọi, nên bạn phải giới thiệu mình trước."),
      ] },
      { say: "Oh, no problem. What happened?", choices: [
        b("There's a big traffic jam on the bridge. I should be there by nine thirty.", "Nêu lý do và thời gian dự kiến: quản lý cần cả hai thông tin."),
        o("Traffic jam.", "Đủ ý nhưng cụt. Nói thêm khi nào bạn tới."),
        x("I don't know.", "Thiếu trách nhiệm. Luôn nêu lý do ngắn và giờ dự kiến."),
      ] },
      { say: "OK. The client meeting starts at nine. Can you join by phone?", choices: [
        b("Sure. Could you send me the link? I'll join from the taxi.", "Đồng ý và đề nghị cụ thể: cho thấy bạn có giải pháp."),
        o("Maybe.", "Không rõ ràng. Quản lý cần câu trả lời có hay không."),
        x("No, I can't do anything now.", "Quá tiêu cực. Hãy đưa phương án thay thế."),
      ] },
      { say: "Will do. Don't worry, just get here safely.", choices: [
        b("Thanks for understanding. See you soon.", "Thanks for understanding: câu chuẩn để kết thúc khi xin lỗi."),
        o("OK, bye.", "Được, nhưng nên cảm ơn sự thông cảm của quản lý."),
        x("You're welcome.", "You're welcome dùng để đáp lời cảm ơn, ở đây không ai cảm ơn bạn."),
      ] },
    ],
    ending: "No problem. I'll send the link now.",
  },
  {
    id: "rp-coffee", stage: 2, icon: "☕", title: "Ordering for the team", titleVi: "Gọi đồ uống cho cả nhóm",
    partner: "Nhân viên quán cà phê", setting: "Bạn xuống quán dưới tòa nhà gọi đồ uống cho 3 người trong nhóm.",
    steps: [
      { say: "Hi there, what can I get you?", choices: [
        b("Hi, could I have two iced lattes and one hot green tea, please?", "Could I have... please: cách gọi món lịch sự và đủ ý."),
        o("Two iced lattes, one hot green tea.", "Hiểu được, nhưng thêm please cho lịch sự."),
        x("I want coffee.", "Thiếu số lượng và loại, nghe khá cộc."),
      ] },
      { say: "Sure. What size would you like?", choices: [
        b("Medium for all of them, please.", "Trả lời gọn cho cả ba món."),
        o("Medium.", "Được, nhưng chưa rõ là cho món nào."),
        x("Yes, please.", "Câu hỏi What size cần trả lời kích cỡ, không phải yes/no."),
      ] },
      { say: "Would you like anything to eat?", choices: [
        b("No, thanks. That's everything.", "No, thanks + That's everything: từ chối lịch sự và báo đã gọi xong."),
        o("No.", "Đúng nhưng hơi cộc, thêm thanks."),
        x("I'm not hungry, I'm a designer.", "Không liên quan, chỉ cần từ chối lịch sự."),
      ] },
      { say: "That's one hundred and fifty thousand. Is it for here or to go?", choices: [
        b("To go, please. Can I pay by card?", "Trả lời đúng câu hỏi và hỏi cách trả tiền."),
        o("Take away.", "Hiểu được; người Mỹ hay nói to go, người Anh nói takeaway."),
        x("Fifteen thousand?", "Nghe nhầm số: one hundred and fifty thousand là 150.000."),
      ] },
    ],
    ending: "Of course. Your drinks will be ready in five minutes.",
  },
  {
    id: "rp-deadline", stage: 3, icon: "📅", title: "Asking for more time", titleVi: "Xin lùi hạn chót",
    partner: "Ms Lee, trưởng phòng", setting: "Báo cáo hạn thứ Sáu nhưng bạn đang thiếu số liệu từ phòng khác. Bạn vào gặp trưởng phòng.",
    steps: [
      { say: "Hi, come in. What can I do for you?", choices: [
        b("Thanks. Do you have a minute to talk about the sales report?", "Hỏi xin thời gian trước khi vào việc: lịch sự với cấp trên."),
        o("I need to talk about the report.", "Rõ ý, nhưng hơi thẳng. Thử Do you have a minute...?"),
        x("The report is impossible.", "Mở đầu tiêu cực, chưa nêu vấn đề cụ thể."),
      ] },
      { say: "Sure. Is there a problem?", choices: [
        b("I'm still waiting for the figures from the finance team, so I may not finish by Friday.", "Nêu nguyên nhân cụ thể và tác động: so I may not..."),
        o("Yes, it will be late.", "Chưa nói lý do, trưởng phòng sẽ phải hỏi thêm."),
        x("Finance team is very lazy.", "Đổ lỗi và chê đồng nghiệp: tránh tuyệt đối."),
      ] },
      { say: "I see. When do you think you can finish it?", choices: [
        b("Would it be possible to extend the deadline until Tuesday?", "Would it be possible...: cách xin rất lịch sự, kèm ngày cụ thể."),
        o("Maybe next week.", "Mơ hồ. Đưa một ngày cụ thể."),
        x("I don't know, it depends on them.", "Thiếu chủ động, quản lý cần một mốc thời gian."),
      ] },
      { say: "Tuesday is fine, but I need a draft on Friday.", choices: [
        b("That works. I'll send you a draft with the data I have by Friday afternoon.", "Đồng ý và nhắc lại cam kết rõ ràng."),
        o("OK, I'll try.", "I'll try nghe thiếu chắc chắn. Hãy cam kết cụ thể."),
        x("A draft is not useful.", "Bác bỏ yêu cầu của quản lý. Hãy đồng ý hoặc đưa phương án khác lịch sự."),
      ] },
    ],
    ending: "Great, thanks for letting me know early.",
  },
  {
    id: "rp-complaint", stage: 4, icon: "😠", title: "An unhappy client", titleVi: "Khách hàng phàn nàn",
    partner: "Mr Smith, khách hàng", setting: "Bạn làm chăm sóc khách hàng. Ông Smith gọi vì hàng giao chậm một tuần.",
    steps: [
      { say: "I ordered fifty chairs two weeks ago and they still haven't arrived!", choices: [
        b("I'm very sorry to hear that. Could I have your order number, please?", "Xin lỗi trước, rồi xin thông tin để kiểm tra: đúng quy trình."),
        o("What is your order number?", "Đúng việc, nhưng thiếu lời xin lỗi khi khách đang bực."),
        x("That's not my fault.", "Khách không quan tâm lỗi của ai, họ cần giải pháp."),
      ] },
      { say: "It's A-seven-two-nine. This is really affecting my business.", choices: [
        b("I completely understand. Let me check that for you right now.", "Thể hiện đồng cảm và hành động ngay."),
        o("OK, wait.", "Hơi cộc với khách đang khó chịu. Thêm Let me check..."),
        x("Many customers have the same problem.", "Câu này làm khách mất niềm tin hơn."),
      ] },
      { say: "So what's going on?", choices: [
        b("There was a problem at the warehouse, but your order left this morning and should arrive tomorrow.", "Giải thích ngắn, tập trung vào tin tốt và thời gian cụ thể."),
        o("It's coming soon.", "Mơ hồ. Khách cần thời gian cụ thể."),
        x("I'm not sure. Maybe next month.", "Thiếu thông tin và làm khách bực hơn."),
      ] },
      { say: "Tomorrow? I hope so. This has been very frustrating.", choices: [
        b("I understand. To apologise, we'd like to offer you free delivery on your next order.", "Đề nghị bù đắp cụ thể giúp giữ khách."),
        o("Sorry again.", "Lịch sự, nhưng chưa có hành động bù đắp."),
        x("Please be patient.", "Nói khách kiên nhẫn khi họ đã chờ một tuần nghe thiếu tôn trọng."),
      ] },
      { say: "Well, that's something. Will you call me when it's on the way?", choices: [
        b("Absolutely. I'll call you tomorrow morning with the delivery time.", "Hứa cụ thể việc gì, khi nào: tạo lại niềm tin."),
        o("Yes.", "Được, nhưng thêm thời gian cụ thể sẽ tốt hơn."),
        x("You can check the website.", "Đẩy việc lại cho khách, ngược với yêu cầu của họ."),
      ] },
    ],
    ending: "OK. Thank you for your help.",
  },
  {
    id: "rp-interview", stage: 4, icon: "💼", title: "A job interview", titleVi: "Phỏng vấn xin việc",
    partner: "Ms Jones, nhà tuyển dụng", setting: "Bạn phỏng vấn vị trí Marketing Executive ở một công ty nước ngoài.",
    steps: [
      { say: "Thanks for coming in. Could you tell me a little about yourself?", choices: [
        b("Sure. I've worked in digital marketing for four years, mainly on social media campaigns for retail brands.", "Nói kinh nghiệm liên quan công việc, ngắn và cụ thể."),
        o("I'm Hoa, I'm twenty-eight, I live in Hanoi.", "Thông tin cá nhân không giúp nhà tuyển dụng. Nói về kinh nghiệm."),
        x("I like shopping and travelling.", "Sở thích không phải điều họ hỏi ở câu mở đầu."),
      ] },
      { say: "What would you say is your biggest achievement?", choices: [
        b("Last year I led a campaign that increased online sales by thirty percent in three months.", "Thành tích có số liệu và thời gian: kiểu trả lời STAR."),
        o("I worked very hard in my last job.", "Chung chung. Đưa ví dụ cụ thể có kết quả."),
        x("I don't have any achievements.", "Không bao giờ nói vậy; hãy chọn một việc bạn làm tốt."),
      ] },
      { say: "Impressive. Why do you want to leave your current job?", choices: [
        b("I've learned a lot there, but I'm looking for a role with more international projects.", "Nói tích cực về chỗ cũ và hướng tới điều mới."),
        o("I want a higher salary.", "Thật lòng nhưng không nên nói đầu tiên trong phỏng vấn."),
        x("My manager is terrible.", "Không chê công ty hoặc sếp cũ khi phỏng vấn."),
      ] },
      { say: "Do you have any questions for us?", choices: [
        b("Yes. What would success look like in this role after six months?", "Câu hỏi thông minh, cho thấy bạn nghĩ về kết quả công việc."),
        o("How many days of holiday do I get?", "Hỏi được, nhưng nên để sau khi có đề nghị."),
        x("No, nothing.", "Không hỏi gì dễ bị xem là thiếu quan tâm."),
      ] },
    ],
    ending: "Good question. We'll be in touch by the end of next week.",
  },
  {
    id: "rp-meeting", stage: 5, icon: "🗣️", title: "Disagreeing in a meeting", titleVi: "Phản đối khéo trong cuộc họp",
    partner: "Tom, đồng nghiệp", setting: "Nhóm bàn việc ra mắt sản phẩm. Tom muốn ra mắt ngay tháng sau.",
    steps: [
      { say: "I think we should launch next month. The sooner, the better.", choices: [
        b("I see your point, but I'm worried we haven't finished testing yet.", "Ghi nhận ý người khác rồi nêu lo ngại cụ thể."),
        o("I don't agree.", "Rõ ràng nhưng thẳng quá trong cuộc họp. Làm mềm câu."),
        x("That's a stupid idea.", "Xúc phạm đồng nghiệp: không bao giờ dùng."),
      ] },
      { say: "Testing can continue after launch. We can fix bugs later.", choices: [
        b("That's true for small bugs, but last time a payment bug cost us a lot of customers.", "Đồng ý một phần, rồi đưa bằng chứng từ kinh nghiệm."),
        o("Bugs are bad.", "Quá chung chung, không thuyết phục."),
        x("You always say that.", "Công kích cá nhân thay vì bàn vấn đề."),
      ] },
      { say: "Hmm. So what do you suggest?", choices: [
        b("What if we launched to a small group of users first, and then to everyone in two months?", "Đề xuất giải pháp dung hòa bằng What if...?"),
        o("Wait two months.", "Có đề xuất nhưng thiếu lý do và cách làm."),
        x("I don't know, it's your project.", "Phản đối mà không có giải pháp làm cuộc họp bế tắc."),
      ] },
      { say: "A soft launch… that could work. Can you prepare a plan?", choices: [
        b("Sure, I'll put together a plan and share it by Thursday.", "Nhận việc và đưa mốc thời gian."),
        o("I can try.", "Nghe thiếu chắc chắn."),
        x("Why me?", "Bạn đưa đề xuất thì nên nhận phần chuẩn bị."),
      ] },
    ],
    ending: "Great. Let's go with a soft launch then.",
  },
  {
    id: "rp-negotiate", stage: 6, icon: "⚖️", title: "Negotiating a price", titleVi: "Đàm phán giá với nhà cung cấp",
    partner: "Mr Wang, nhà cung cấp", setting: "Bạn mua 1.000 bộ đồng phục cho công ty. Nhà cung cấp báo 200.000 đồng một bộ.",
    steps: [
      { say: "So, as I said, the price is two hundred thousand dong per set.", choices: [
        b("Thanks. That's a bit higher than we expected. Is there any flexibility on the price?", "Mở lời đàm phán nhẹ nhàng, không từ chối thẳng."),
        o("Too expensive.", "Rõ ý nhưng thiếu khéo, dễ làm đối tác phòng thủ."),
        x("OK, we accept.", "Chấp nhận ngay là bỏ lỡ cơ hội đàm phán."),
      ] },
      { say: "Well, what did you have in mind?", choices: [
        b("If we order one thousand sets, could you do one hundred and seventy thousand?", "Câu điều kiện If we..., could you...: đổi số lượng lấy giá."),
        o("One hundred and seventy thousand.", "Đưa giá nhưng không nêu lý do đối tác nên đồng ý."),
        x("Fifty thousand.", "Giá phi thực tế làm mất thiện chí."),
      ] },
      { say: "That's too low for us. The best I can do is one hundred and ninety.", choices: [
        b("How about one hundred and eighty, and we pay fifty percent upfront?", "Đề nghị gặp giữa đường kèm lợi ích cho đối tác."),
        o("Can you go lower?", "Hỏi được, nhưng không đưa gì để đổi."),
        x("Then we'll find another supplier.", "Dọa quá sớm có thể làm hỏng cuộc đàm phán."),
      ] },
      { say: "Fifty percent upfront… OK, one hundred and eighty it is.", choices: [
        b("Great, I think we have a deal. I'll send the contract today.", "Chốt rõ ràng và nêu bước tiếp theo."),
        o("Good.", "Được, nhưng nên xác nhận và nói bước tiếp theo."),
        x("Can you do one hundred and seventy?", "Đã đồng ý mà còn ép tiếp là mất uy tín."),
      ] },
    ],
    ending: "Perfect. It's a pleasure doing business with you.",
  },
];

export const roleplayById = (id: string) => ROLEPLAYS.find((r) => r.id === id);
export const LEVEL_POINTS = { best: 2, ok: 1, bad: 0 } as const;
