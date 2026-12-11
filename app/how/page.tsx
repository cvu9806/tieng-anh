import Link from "next/link";
import Shell from "@/components/Shell";

export const metadata = { title: "Vì sao học thế này" };

const RULES = [
  { icon: "🔁", title: "Ôn ngắt quãng", body: "Mỗi bài đã học có lịch ôn riêng: 1 ngày, 3 ngày, 1 tuần, rồi giãn dần tới vài tháng. Ôn đúng lúc sắp quên giúp nhớ lâu hơn nhiều so với học dồn một lần. Áp dụng cho cả từ vựng, ngữ pháp, nghe và đọc, không chỉ thẻ từ.", where: "Ôn thẻ, Ôn trộn bài cũ, Sổ lỗi" },
  { icon: "🧠", title: "Tự nhớ lại thay vì đọc lại", body: "Làm lại câu hỏi hiệu quả hơn đọc lại lý thuyết, vì chính lúc cố nhớ là lúc trí nhớ được củng cố. Thẻ từ đã gặp sẽ bắt bạn tự gõ từ tiếng Anh trước khi xem đáp án.", where: "Ôn trộn, thẻ từ gõ đáp án" },
  { icon: "🔀", title: "Trộn nhiều dạng bài", body: "Khi ôn, câu của nhiều bài và nhiều dạng xen kẽ nhau, không nhóm theo bài. Bạn phải tự nhận ra cần dùng quy tắc nào, giống như khi đi thi và khi nói thật.", where: "Ôn trộn, Ôn tổng hợp tuần" },
  { icon: "🎯", title: "Độ khó vừa sức", body: "App theo dõi tỉ lệ đúng các lượt ôn gần đây. Đúng trên 90% thì tăng câu tự điền, tự sắp xếp; dưới 65% thì nhẹ bớt để bạn lấy lại nhịp. Mức khó vừa phải giúp học nhanh nhất.", where: "Ôn trộn" },
  { icon: "⚡", title: "Phản hồi ngay", body: "Mỗi câu đều có đáp án và giải thích ngay sau khi trả lời, khi lỗi còn mới. Câu sai vào Sổ lỗi và quay lại sau 1 ngày, 3 ngày rồi 7 ngày; đúng 3 lần cách quãng mới gạch. Từ vựng bạn từng quên cũng quay lại theo đúng bậc 1 → 3 → 7 ngày trước khi giãn xa hơn.", where: "Bài học, Sổ lỗi, Ôn thẻ" },
  { icon: "📕", title: "Sổ lỗi của riêng bạn", body: "App tự xếp lỗi sai thành từng loại: quên s/es, chia sai thì, mạo từ, giới từ, trật tự từ... Mỗi tuần, 3 loại bạn hay mắc nhất thành một bài luyện 12 câu, gồm câu bạn từng sai và câu mới cùng loại, để chắc là bạn nắm quy tắc chứ không chỉ nhớ đáp án.", where: "Sổ lỗi, Luyện lỗi của tuần" },
  { icon: "📮", title: "Mỗi tuần một sản phẩm thật", body: "Cuối tuần bạn nộp một bài Nói hoặc Viết hoàn chỉnh theo đề hợp chặng, dùng cụm từ vừa học và tự soát lỗi hay mắc. Bài được chấm band và lưu vào hồ sơ, nên bạn thấy rõ mình đi từ đâu tới đâu sau vài tháng.", where: "Bài nộp tuần" },
  { icon: "📅", title: "Ôn tổng hợp định kỳ", body: "Mỗi tuần một bài 15 câu trộn từ mọi bài đã học, ưu tiên bài bạn hay quên và bài lâu chưa gặp. Bài làm kém sẽ được kéo về lịch ôn sớm.", where: "Ôn tổng hợp tuần" },
  { icon: "🪜", title: "Học chắc rồi mới lên", body: "Bài qua khi đúng từ 60%, chặng qua khi bài kiểm tra cuối chặng đạt từ 70%. Kế hoạch Hôm nay luôn đặt phần ôn bài cũ trước bài mới.", where: "Lộ trình, Hôm nay" },
];

export default function How() {
  return (
    <Shell>
      <div className="topbar"><Link href="/today" className="back">← Hôm nay</Link></div>
      <h1>Vì sao học thế này?</h1>
      <p className="muted small">App áp dụng những quy luật học tập đã được nghiên cứu kỹ trong tâm lý học nhận thức. Bạn không cần nhớ tên các quy luật, chỉ cần làm theo kế hoạch Hôm nay.</p>
      {RULES.map((r) => (
        <div key={r.title} className="card">
          <h3>{r.icon} {r.title}</h3>
          <p className="small" style={{ marginBottom: 6 }}>{r.body}</p>
          <p className="small muted" style={{ marginBottom: 0 }}>Ở đâu trong app: {r.where}</p>
        </div>
      ))}
      <Link href="/practice/mixed" className="btn block">Thử ôn trộn bài cũ</Link>
    </Shell>
  );
}
