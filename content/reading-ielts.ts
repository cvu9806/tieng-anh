import type { ReadingPassage, ReadingQ } from "./reading.ts";

// Bài đọc kiểu IELTS Academic cho chặng 4-7 (rút gọn: 300-450 từ, 8-10 câu).
const TF = ["True", "False", "Not Given"];
const YN = ["Yes", "No", "Not Given"];
const tf = (prompt: string, answer: 0 | 1 | 2, explain: string): ReadingQ => ({ kind: "mcq", prompt, options: TF, answer, explain });
const yn = (prompt: string, answer: 0 | 1 | 2, explain: string): ReadingQ => ({ kind: "mcq", prompt, options: YN, answer, explain });
const hd = (list: string[], para: string, answer: number, explain: string): ReadingQ => ({ kind: "mcq", prompt: `Paragraph ${para}`, options: list, answer, explain });

const H_URBAN = [
  "i. A solution borrowed from nature",
  "ii. Why cities are hotter than the countryside",
  "iii. The cost of air conditioning",
  "iv. Evidence that the approach works",
  "v. Who suffers most",
];
const H_BILINGUAL = [
  "i. An advantage that fades with age",
  "ii. A long-held belief overturned",
  "iii. How children learn to read",
  "iv. Benefits in later life",
  "v. A more cautious view",
  "vi. The cost of language classes",
];
const H_MEMORY = [
  "i. Why rereading feels effective",
  "ii. The power of testing yourself",
  "iii. A popular habit with little value",
  "iv. Spacing out study sessions",
  "v. The role of sleep",
  "vi. Problems with exams in schools",
];
const H_FOOD = [
  "i. Growing food without soil",
  "ii. Doubts about energy use",
  "iii. A challenge for a growing population",
  "iv. The history of greenhouses",
  "v. Advantages over traditional farms",
];

export const READING_IELTS: ReadingPassage[] = [
  // ---------- Chặng 4 ----------
  {
    id: "r4-heat", stage: 4, title: "Cooling the city", titleVi: "Làm mát thành phố", minutes: 15,
    paragraphs: [
      { label: "A", text: "On a summer afternoon, the centre of a large city can be up to seven degrees Celsius warmer than the surrounding countryside. This effect, known as the urban heat island, occurs because concrete and asphalt absorb heat during the day and release it slowly at night. A lack of trees, together with heat from cars and air conditioners, makes the problem worse." },
      { label: "B", text: "The consequences are not shared equally. Elderly people and those who work outdoors, such as construction workers and street vendors, face the greatest risk of heat-related illness. Low-income neighbourhoods tend to have fewer parks and more densely packed housing, so residents there experience higher temperatures than people in wealthier areas." },
      { label: "C", text: "One increasingly popular response is to bring nature back into the city. Planting trees along streets provides shade, and leaves release water vapour, which cools the air around them. Some cities have also introduced 'green roofs', covered with plants, which reduce the temperature of the building below." },
      { label: "D", text: "There is growing evidence that such measures make a measurable difference. In Medellín, Colombia, a network of 'green corridors' along roads and waterways lowered local temperatures by around two degrees within three years. The project also created jobs for local residents, who were trained as gardeners to maintain the new plants." },
    ],
    sections: [
      { type: "headings", instruction: "Chọn tiêu đề đúng (i–v) cho mỗi đoạn. Có 1 tiêu đề thừa.", questions: [
        hd(H_URBAN, "A", 1, "Đoạn A giải thích nguyên nhân thành phố nóng hơn nông thôn (concrete, asphalt, ít cây)."),
        hd(H_URBAN, "B", 4, "Đoạn B: \"The consequences are not shared equally\": người già, người làm ngoài trời, khu nghèo chịu nhiều nhất."),
        hd(H_URBAN, "C", 0, "Đoạn C: \"bring nature back into the city\": giải pháp lấy từ thiên nhiên."),
        hd(H_URBAN, "D", 3, "Đoạn D: \"growing evidence... measurable difference\": bằng chứng ở Medellín."),
      ] },
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Cities release heat more quickly than the countryside at night.", 1, "\"release it slowly at night\": chậm, không phải nhanh."),
        tf("Street vendors are among those most at risk from heat.", 0, "\"those who work outdoors, such as construction workers and street vendors\"."),
        tf("Green roofs are cheaper to build than normal roofs.", 2, "Bài không nói chi phí làm mái xanh."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ và/hoặc một số.", questions: [
        { kind: "fill", prompt: "In Medellín, temperatures fell by about ___ degrees.", answers: ["two", "2"], explain: "\"lowered local temperatures by around two degrees\"." },
        { kind: "fill", prompt: "Local residents were trained to work as ___.", answers: ["gardeners"], explain: "\"who were trained as gardeners\"." },
      ] },
    ],
  },
  {
    id: "r4-bilingual", stage: 4, title: "The bilingual brain", titleVi: "Bộ não song ngữ", minutes: 15,
    paragraphs: [
      { label: "A", text: "For much of the twentieth century, parents and teachers were warned that raising a child with two languages would cause confusion and slow down learning. Early studies seemed to support this view, as bilingual children often scored lower on vocabulary tests. However, later researchers pointed out that these tests counted words in only one language. When both languages were included, bilingual children knew as many words as their peers, or more." },
      { label: "B", text: "Since the 1990s, a number of studies have suggested that bilingual people may have an advantage in what psychologists call 'executive control': the ability to focus on relevant information and ignore distractions. The theory is that constantly switching between two languages gives the brain regular practice in managing attention." },
      { label: "C", text: "Perhaps the most striking claim concerns old age. A study in Toronto found that bilingual patients developed symptoms of dementia, on average, four years later than patients who spoke only one language. Researchers stressed that bilingualism does not prevent the disease, but it may help the brain cope with damage for longer." },
      { label: "D", text: "Not all scientists are convinced. Several large studies in recent years have failed to find any executive control advantage in bilingual adults, and some argue that earlier positive results were published simply because they were more interesting. Most researchers now agree that learning a second language has clear social and professional benefits, whatever its effects on the brain." },
    ],
    sections: [
      { type: "headings", instruction: "Chọn tiêu đề đúng cho mỗi đoạn. Đoạn B không cần làm. Có 3 tiêu đề thừa.", questions: [
        hd(H_BILINGUAL, "A", 1, "Đoạn A: niềm tin cũ (song ngữ gây rối) bị lật lại khi tính cả hai ngôn ngữ."),
        hd(H_BILINGUAL, "C", 3, "Đoạn C nói về tuổi già, sa sút trí tuệ đến muộn hơn: lợi ích về sau."),
        hd(H_BILINGUAL, "D", 4, "Đoạn D: \"Not all scientists are convinced\": quan điểm thận trọng hơn."),
      ] },
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Early vocabulary tests only measured one of the child's languages.", 0, "\"these tests counted words in only one language\"."),
        tf("Bilingual children learn to read earlier than other children.", 2, "Bài không nói về việc học đọc."),
        tf("The Toronto study showed that bilingualism prevents dementia.", 1, "\"bilingualism does not prevent the disease\"."),
      ] },
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "According to the theory in paragraph B, bilinguals may have better executive control because they", options: ["study grammar more carefully", "regularly switch between languages", "start school earlier", "read more books"], answer: 1, explain: "\"constantly switching between two languages gives the brain regular practice\"." },
        { kind: "mcq", prompt: "Some scientists think earlier positive results were published because they were", options: ["more interesting", "based on larger studies", "funded by schools", "easier to repeat"], answer: 0, explain: "\"published simply because they were more interesting\"." },
      ] },
    ],
  },
  // ---------- Chặng 5 ----------
  {
    id: "r5-memory", stage: 5, title: "How to study effectively", titleVi: "Học thế nào cho hiệu quả", minutes: 18,
    paragraphs: [
      { label: "A", text: "Ask students how they prepare for an exam, and most will say that they reread their notes and highlight important passages. Surveys suggest that more than 80% of university students rely on these methods. Yet a major review of learning research, published in 2013, rated both highlighting and rereading as having 'low utility': they take time but produce relatively little long-term learning." },
      { label: "B", text: "Part of the reason these techniques are so popular is that they create an illusion of mastery. When we read a text for the second time, it feels familiar, and we mistake this familiarity for understanding. The problem only becomes apparent in the exam room, when the information has to be produced without the text in front of us." },
      { label: "C", text: "By contrast, the same review gave its highest rating to 'practice testing'. Trying to recall information, whether through flashcards, past papers or simply writing down everything one remembers, strengthens memory far more than reviewing it passively. Crucially, this works even when learners get the answer wrong, provided they check the correct answer afterwards." },
      { label: "D", text: "The second highly rated technique was 'distributed practice', in which study is spread over several sessions rather than concentrated in one. In one experiment, students who studied vocabulary in three sessions a week apart remembered almost twice as many words a month later as those who spent the same total time studying in a single session. Cramming the night before an exam may help a student pass, but most of the material is soon forgotten." },
    ],
    sections: [
      { type: "headings", instruction: "Chọn tiêu đề đúng cho mỗi đoạn. Có 2 tiêu đề thừa.", questions: [
        hd(H_MEMORY, "A", 2, "Đoạn A: thói quen phổ biến (đọc lại, tô đậm) nhưng 'low utility'."),
        hd(H_MEMORY, "B", 0, "Đoạn B giải thích vì sao đọc lại tạo cảm giác hiểu (illusion of mastery)."),
        hd(H_MEMORY, "C", 1, "Đoạn C: practice testing, tự kiểm tra."),
        hd(H_MEMORY, "D", 3, "Đoạn D: distributed practice, chia buổi học cách xa nhau."),
      ] },
      { type: "ynng", instruction: "Các câu sau có đúng với quan điểm trong bài không? Yes, No hay Not Given?", questions: [
        yn("Highlighting is an effective way to remember information.", 1, "Bài đánh giá highlighting là 'low utility': ngược với câu hỏi."),
        yn("Making mistakes during practice testing can still be useful.", 0, "\"this works even when learners get the answer wrong, provided they check\"."),
        yn("Teachers should stop giving students homework.", 2, "Bài không bàn về bài tập về nhà."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "Rereading creates an illusion of ___.", answers: ["mastery"], explain: "\"they create an illusion of mastery\"." },
        { kind: "fill", prompt: "Students who studied in three sessions remembered almost ___ as many words.", answers: ["twice"], explain: "\"remembered almost twice as many words\"." },
      ] },
    ],
  },
  {
    id: "r5-gig", stage: 5, title: "The gig economy", titleVi: "Kinh tế việc làm tự do", minutes: 18,
    paragraphs: [
      { label: "A", text: "Ride-hailing drivers, food delivery riders and freelance designers who find work through apps are all part of what is known as the 'gig economy'. Instead of a permanent contract, these workers are paid for each task, or 'gig', they complete. In Southeast Asia, the number of people earning at least part of their income in this way has grown rapidly over the past decade." },
      { label: "B", text: "For many workers, the main attraction is flexibility. A delivery rider can choose when to log on to the app, which allows students to work around their classes and parents to work around school hours. For others, gig work provides a source of income while they look for a permanent job, or a way to earn extra money in the evenings." },
      { label: "C", text: "However, this flexibility comes at a price. Because gig workers are usually classed as self-employed, they are not entitled to sick pay, paid holidays or employer contributions to social insurance. Their income can also be unpredictable: when an app lowers the fee it pays per delivery, workers have little choice but to accept it, since they have no union to negotiate on their behalf." },
      { label: "D", text: "Governments have begun to respond. In 2021, the UK Supreme Court ruled that drivers for one major ride-hailing company should be treated as workers, with the right to a minimum wage. Indonesia and Malaysia have introduced schemes that allow gig workers to join social insurance programmes, although take-up has so far been low." },
    ],
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "Gig workers are paid", options: ["a fixed monthly salary", "for each task they complete", "only if they work full-time", "by the government"], answer: 1, explain: "\"paid for each task, or 'gig', they complete\"." },
        { kind: "mcq", prompt: "According to paragraph B, gig work suits students because they can", options: ["earn more than in an office", "choose their working hours", "work from home", "get training"], answer: 1, explain: "\"can choose when to log on... work around their classes\"." },
        { kind: "mcq", prompt: "Why do workers usually accept lower fees?", options: ["They have no union", "They are paid in advance", "They prefer short gigs", "Fees are set by the government"], answer: 0, explain: "\"they have no union to negotiate on their behalf\"." },
      ] },
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Gig workers in most countries receive paid holidays.", 1, "\"not entitled to sick pay, paid holidays\"."),
        tf("Most gig workers in Southeast Asia are under 25.", 2, "Bài không nói độ tuổi."),
        tf("Many gig workers in Indonesia and Malaysia have joined the new insurance schemes.", 1, "\"take-up has so far been low\": ít người tham gia, nên câu này sai."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "The UK court said the drivers had the right to a ___.", answers: ["minimum wage"], explain: "\"with the right to a minimum wage\"." },
        { kind: "fill", prompt: "Gig workers are usually classed as ___.", answers: ["self-employed"], explain: "\"usually classed as self-employed\"." },
      ] },
    ],
  },
  // ---------- Chặng 6 ----------
  {
    id: "r6-vertical", stage: 6, title: "Farming upwards", titleVi: "Nông trại thẳng đứng", minutes: 20,
    paragraphs: [
      { label: "A", text: "By 2050, the world's population is expected to approach ten billion, and around two thirds of those people will live in cities. Feeding them will require a substantial increase in food production at a time when farmland is being lost to urban expansion, soil degradation and an increasingly unpredictable climate." },
      { label: "B", text: "Vertical farming has been proposed as one answer. In these facilities, crops such as lettuce and herbs are grown in stacked layers inside warehouses, under LED lights. Most use hydroponic systems, in which plant roots sit in water enriched with nutrients, so no soil is required at all." },
      { label: "C", text: "Supporters point to several advantages. Because conditions are fully controlled, crops can be harvested all year round and are unaffected by droughts or floods. Vertical farms typically use up to 95% less water than conventional agriculture, and no pesticides are needed. Being located inside cities, they also cut the distance food must travel to reach consumers." },
      { label: "D", text: "Critics, however, highlight the enormous amount of electricity required to power artificial lighting and climate control. Unless this energy comes from renewable sources, the carbon footprint of a vertically farmed lettuce may exceed that of one grown in a field and transported by truck. High energy prices in 2022 forced several well-funded vertical farming companies into bankruptcy, and so far the technology has proved economical only for high-value, fast-growing crops, not for staples such as rice or wheat." },
    ],
    sections: [
      { type: "headings", instruction: "Chọn tiêu đề đúng cho mỗi đoạn. Có 1 tiêu đề thừa.", questions: [
        hd(H_FOOD, "A", 2, "Đoạn A: dân số tăng, đất canh tác mất: thách thức nuôi dân số."),
        hd(H_FOOD, "B", 0, "Đoạn B: thủy canh, \"no soil is required\"."),
        hd(H_FOOD, "C", 4, "Đoạn C: \"Supporters point to several advantages\"."),
        hd(H_FOOD, "D", 1, "Đoạn D: điện năng khổng lồ, nghi ngờ về năng lượng."),
      ] },
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Vertical farms are affected by bad weather.", 1, "\"unaffected by droughts or floods\"."),
        tf("Vertical farms need pesticides only occasionally.", 1, "\"no pesticides are needed\": hoàn toàn không cần."),
        tf("Vertical farms create more jobs than traditional farms.", 2, "Bài không nói về việc làm."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ BA từ trong bài.", questions: [
        { kind: "fill", prompt: "Vertical farms can use up to 95% less ___.", answers: ["water"], explain: "\"use up to 95% less water\"." },
        { kind: "fill", prompt: "So far, vertical farming is only economical for high-value, ___ crops.", answers: ["fast-growing", "fast growing"], explain: "\"economical only for high-value, fast-growing crops\"." },
        { kind: "fill", prompt: "Several companies went bankrupt because of high ___ in 2022.", answers: ["energy prices"], explain: "\"High energy prices in 2022 forced... into bankruptcy\"." },
      ] },
    ],
  },
  {
    id: "r6-tourism", stage: 6, title: "When tourists are too many", titleVi: "Khi du khách quá đông", minutes: 20,
    paragraphs: [
      { text: "The term 'overtourism' has entered everyday vocabulary to describe destinations where the number of visitors has begun to damage the very qualities that attracted them. Venice, a city of about 50,000 residents in its historic centre, receives more than 20 million visitors a year. Residents complain of crowded streets, rising rents, and the replacement of everyday shops with souvenir stalls, and the city's population has fallen steadily for decades." },
      { text: "The problem is not confined to Europe. Maya Bay in Thailand, made famous by a Hollywood film, was receiving up to 5,000 visitors a day before authorities closed it in 2018. The closure, originally planned for four months, lasted almost four years, during which time scientists recorded a significant recovery of coral reefs and the return of blacktip reef sharks." },
      { text: "Policymakers have experimented with a range of tools. Amsterdam has banned new souvenir shops in its centre and stopped promoting itself abroad. Venice introduced an entry fee for day-trippers in 2024, while Bhutan has long charged visitors a daily 'sustainable development fee' to limit numbers and fund conservation. Critics argue that such charges turn travel into a privilege of the wealthy, but supporters reply that they simply make visitors pay for costs that local communities would otherwise bear." },
      { text: "Ultimately, many researchers believe the most effective approach is to spread visitors more evenly, both geographically and across the seasons. Encouraging travel to lesser-known regions can relieve pressure on famous sites while bringing much-needed income to places that currently see few tourists." },
    ],
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "The writer uses Venice as an example of a place where", options: ["tourism has caused the local population to decline", "tourism is strictly controlled", "visitor numbers have fallen", "rents have become cheaper"], answer: 0, explain: "\"the city's population has fallen steadily for decades\"." },
        { kind: "mcq", prompt: "How long was Maya Bay closed in the end?", options: ["Four months", "One year", "Almost four years", "It is still closed"], answer: 2, explain: "\"originally planned for four months, lasted almost four years\"." },
        { kind: "mcq", prompt: "Supporters of tourist fees believe that they", options: ["make travel a luxury", "make visitors pay for costs locals would otherwise pay", "increase visitor numbers", "are unfair to day-trippers"], answer: 1, explain: "\"make visitors pay for costs that local communities would otherwise bear\"." },
      ] },
      { type: "tfng", instruction: "True, False hay Not Given?", questions: [
        tf("Amsterdam spends more on promoting tourism abroad than before.", 1, "\"stopped promoting itself abroad\"."),
        tf("Bhutan's fee is used partly to protect the environment.", 0, "\"to limit numbers and fund conservation\"."),
        tf("Venice's entry fee has reduced the number of day-trippers.", 2, "Bài chỉ nói Venice áp phí năm 2024, không nói kết quả."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "During the closure, scientists saw the recovery of ___.", answers: ["coral reefs"], explain: "\"a significant recovery of coral reefs\"." },
        { kind: "fill", prompt: "Researchers suggest spreading visitors across regions and ___.", answers: ["seasons", "the seasons"], explain: "\"both geographically and across the seasons\"." },
      ] },
    ],
  },
  // ---------- Chặng 7 ----------
  {
    id: "r7-placebo", stage: 7, title: "The puzzle of the placebo", titleVi: "Bí ẩn của giả dược", minutes: 20,
    paragraphs: [
      { label: "A", text: "A placebo is a treatment with no active ingredient, such as a sugar pill, which is nonetheless followed by an improvement in the patient's condition. Since the 1950s, placebos have been an essential tool in medical research: new drugs are tested against them, and a drug is only considered effective if it outperforms the placebo by a meaningful margin." },
      { label: "B", text: "What is less widely appreciated is how powerful the placebo response can be. In trials of treatments for chronic pain, depression and irritable bowel syndrome, as many as a third of patients who receive a placebo report substantial improvement. Brain-imaging studies have shown that, in some cases, placebos trigger the release of the body's own pain-relieving chemicals, which suggests that the effect is not merely imagined." },
      { label: "C", text: "Intriguingly, the context in which a placebo is given appears to matter as much as the pill itself. Patients tend to respond more strongly to injections than to tablets, to expensive-looking pills than to cheap ones, and to doctors who are warm and attentive than to those who are rushed. Such findings have led some researchers to argue that the 'placebo effect' is better understood as the effect of the whole therapeutic encounter." },
      { label: "D", text: "Perhaps most surprisingly, placebos can work even when patients know they are taking one. In a 2010 Harvard study, patients with irritable bowel syndrome were given pills openly described as 'made of an inert substance, like sugar pills'. After three weeks, they reported significantly greater relief than a control group who received no treatment. Researchers caution, however, that placebos relieve symptoms such as pain and nausea, but there is no evidence that they shrink tumours or cure infections." },
    ],
    sections: [
      { type: "info", instruction: "Đoạn nào (A–D) chứa thông tin sau?", questions: [
        { kind: "mcq", prompt: "a description of a study in which patients were told the truth about their pills", options: ["A", "B", "C", "D"], answer: 3, explain: "Đoạn D: thí nghiệm Harvard 2010, thuốc được mô tả công khai là giả." },
        { kind: "mcq", prompt: "physical evidence that the placebo response is real", options: ["A", "B", "C", "D"], answer: 1, explain: "Đoạn B: chụp não cho thấy cơ thể tiết chất giảm đau." },
        { kind: "mcq", prompt: "the role of placebos in testing new medicines", options: ["A", "B", "C", "D"], answer: 0, explain: "Đoạn A: thuốc mới được thử so với giả dược." },
        { kind: "mcq", prompt: "the influence of a doctor's manner", options: ["A", "B", "C", "D"], answer: 2, explain: "Đoạn C: \"doctors who are warm and attentive\"." },
      ] },
      { type: "ynng", instruction: "Yes, No hay Not Given theo quan điểm của tác giả?", questions: [
        yn("The strength of the placebo response is generally underestimated.", 0, "\"What is less widely appreciated is how powerful the placebo response can be\"."),
        yn("Placebos can cure bacterial infections.", 1, "\"no evidence that they... cure infections\"."),
        yn("Doctors should routinely prescribe placebos instead of real drugs.", 2, "Tác giả không đưa ra khuyến nghị này."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "Patients respond more strongly to injections than to ___.", answers: ["tablets"], explain: "\"more strongly to injections than to tablets\"." },
        { kind: "fill", prompt: "Some researchers prefer to speak of the effect of the whole therapeutic ___.", answers: ["encounter"], explain: "\"the effect of the whole therapeutic encounter\"." },
      ] },
    ],
  },
  {
    id: "r7-automation", stage: 7, title: "Will machines take our jobs?", titleVi: "Máy móc có lấy mất việc làm?", minutes: 20,
    paragraphs: [
      { text: "Anxiety about machines replacing human workers is hardly new. In the early nineteenth century, English textile workers known as Luddites smashed the mechanised looms they blamed for destroying their livelihoods. Yet in the two centuries that followed, technological progress coincided with an enormous expansion of employment, as new industries absorbed workers displaced from old ones. Economists have therefore tended to dismiss fears of 'technological unemployment' as a recurring fallacy." },
      { text: "Recent advances in artificial intelligence have revived the debate. Earlier waves of automation mainly affected routine manual tasks, such as assembling products on a production line. By contrast, modern AI systems can draft legal documents, analyse medical scans and write computer code, tasks once assumed to require years of professional training. A widely cited 2013 Oxford study estimated that 47% of US jobs were at high risk of automation, although subsequent analyses using different methods arrived at figures closer to 10%." },
      { text: "The distinction between jobs and tasks is crucial here. Most occupations consist of a bundle of tasks, only some of which can be automated. When cash machines spread across the United States, many predicted the end of the bank teller. In fact, the number of tellers continued to grow for several decades, because cheaper branches meant banks opened more of them, and tellers shifted towards customer service and selling financial products." },
      { text: "None of this guarantees a painless transition. Even when new jobs emerge, they may require different skills, appear in different places, or pay less than the jobs they replace. In my view, the central policy question is therefore not whether AI will destroy work altogether, which seems unlikely, but how societies can help displaced workers retrain and share fairly in the gains that the technology produces." },
    ],
    sections: [
      { type: "mcq", instruction: "Chọn đáp án đúng.", questions: [
        { kind: "mcq", prompt: "The writer mentions the Luddites in order to show that", options: ["early machines were dangerous", "fears about automation have a long history", "textile workers were well paid", "new industries rarely appear"], answer: 1, explain: "\"Anxiety about machines replacing human workers is hardly new\"." },
        { kind: "mcq", prompt: "What makes modern AI different from earlier automation?", options: ["It is cheaper", "It can perform tasks that need professional training", "It only affects factories", "It creates more jobs"], answer: 1, explain: "\"tasks once assumed to require years of professional training\"." },
        { kind: "mcq", prompt: "The example of bank tellers shows that", options: ["automating some tasks does not always reduce jobs", "cash machines failed", "banks closed many branches", "tellers lost their jobs quickly"], answer: 0, explain: "\"the number of tellers continued to grow for several decades\"." },
      ] },
      { type: "ynng", instruction: "Yes, No hay Not Given theo quan điểm của tác giả?", questions: [
        yn("It is likely that AI will eliminate work completely.", 1, "Tác giả: \"whether AI will destroy work altogether, which seems unlikely\"."),
        yn("New jobs created by technology may be lower paid.", 0, "\"or pay less than the jobs they replace\"."),
        yn("The 2013 Oxford study used the most reliable method.", 2, "Tác giả chỉ nêu các phân tích sau ra con số khác, không nói phương pháp nào đáng tin nhất."),
      ] },
      { type: "completion", instruction: "Điền KHÔNG QUÁ HAI từ trong bài.", questions: [
        { kind: "fill", prompt: "Economists have called technological unemployment a recurring ___.", answers: ["fallacy"], explain: "\"a recurring fallacy\"." },
        { kind: "fill", prompt: "Most occupations consist of a ___ of tasks.", answers: ["bundle"], explain: "\"a bundle of tasks\"." },
      ] },
    ],
  },
];
