import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import { countDue, countDueMistakes, openMistakes } from "@/lib/learning";

export const dynamic = "force-dynamic";

export default async function Practice() {
  const u = await requireUser();
  const items = [
    { href: "/week", icon: "📮", title: "Bài nộp tuần", desc: "Mỗi tuần một bài Nói hoặc Viết hoàn chỉnh, có chấm band và hồ sơ tiến bộ qua các tuần." },
    { href: "/mistakes/week", icon: "🎯", title: "Luyện lỗi của tuần", desc: "App gom lỗi bạn hay mắc (quên s, chia sai thì...) thành 12 câu luyện riêng." },
    { href: "/practice/roleplay", icon: "🎭", title: "Hội thoại nhập vai", desc: "8 tình huống công sở: chọn câu đáp, nhận góp ý ngay, nghe giọng đối phương." },
    { href: "/practice/match", icon: "⚡", title: "Ghép cặp nhanh", desc: "Trò chơi 1 phút: ghép từ với nghĩa, phá kỷ lục của chính bạn." },
    { href: "/practice/mixed", icon: "🔀", title: "Ôn trộn bài cũ", desc: "Câu từ nhiều bài đã học xen kẽ nhau, lịch ôn giãn dần, độ khó tự chỉnh." },
    { href: "/practice/speaking", icon: "🎙️", title: "Luyện Nói", desc: "Đọc to câu mẫu, máy nghe và chỉ ra từ chưa rõ." },
    { href: "/practice/writing", icon: "✍️", title: "Luyện Viết", desc: "Viết theo đề, nhận band ước tính và gợi ý sửa." },
    { href: "/practice/recordings", icon: "🎧", title: "Bản ghi của tôi", desc: "Nghe lại giọng mình khi luyện Nói, so với giọng mẫu." },
    { href: "/practice/listening", icon: "🎧", title: "Nghe chép chính tả", desc: "Nghe từng câu rồi gõ lại, xem mình sót từ nào." },
    { href: "/mock", icon: "📝", title: "Thi thử IELTS", desc: "Đề rút gọn 60 phút đủ 4 kỹ năng, quy ra band." },
    { href: "/practice/listening/tests", icon: "🎧", title: "Luyện Nghe", desc: "14 bài nghe theo chặng: điền phiếu, chọn đáp án, nối thông tin, có lời thoại." },
    { href: "/practice/reading", icon: "📖", title: "Luyện Đọc", desc: "14 bài đọc theo chặng, True/False/Not Given, Matching headings, có giải thích." },
    { href: "/practice/phrases", icon: "🗣️", title: "Mẫu câu công sở", desc: "12 tình huống: họp, email, gọi điện, khách hàng, phỏng vấn, đàm phán." },
    { href: "/practice/vocab", icon: "📚", title: "Từ vựng theo chủ đề", desc: "16 chủ đề theo chặng: công sở, rồi Environment, Technology, Education..." },
    { href: "/review", icon: "🃏", title: "Ôn từ vựng", desc: `${countDue(u.id)} thẻ đến hạn hôm nay.` },
    { href: "/mistakes", icon: "📕", title: "Sổ lỗi", desc: `${countDueMistakes(u.id)} lỗi đến hạn, ${openMistakes(u.id, 500).length} lỗi chưa sửa xong.` },
  ];
  return (
    <Shell>
      <h1>Luyện</h1>
      <p className="muted small">Luyện thêm ngoài bài học chính. Mỗi lượt đều được tính vào chuỗi ngày.</p>
      {items.map((it) => (
        <Link key={it.href} href={it.href} className="card row" style={{ color: "inherit", display: "flex" }}>
          <span style={{ fontSize: 30 }}>{it.icon}</span>
          <span className="grow"><b>{it.title}</b><br /><span className="small muted">{it.desc}</span></span>
          <span className="muted">›</span>
        </Link>
      ))}
    </Shell>
  );
}
