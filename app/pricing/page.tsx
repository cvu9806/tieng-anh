import Link from "next/link";
import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";

const PLANS = [
  { name: "Miễn phí", price: "0đ", note: "mãi mãi", feats: ["Bài xếp chặng", "Bài học và bài tập chặng 0–2", "Ôn tập thẻ, Sổ lỗi", "Luyện Nói 3 lượt/tuần, Viết 1 bài/tuần"] },
  { name: "Gói Chặng", price: "[giá]", note: "mỗi tháng", feats: ["Toàn bộ 8 chặng", "Không giới hạn Nói, Viết chấm AI", "Kiểm tra cuối chặng đầy đủ", "Đề thi thử IELTS"], hot: true },
  { name: "Gói Kèm giáo viên", price: "[giá]", note: "mỗi tháng", feats: ["Mọi thứ của Gói Chặng", "Giáo viên chấm Viết, Nói từ chặng 6", "Phản hồi trong 48 giờ"] },
];

export default async function Pricing() {
  await requireUser();
  return (
    <Shell>
      <div className="topbar"><Link href="/progress" className="back">← Tiến bộ</Link></div>
      <h1>Gói và giá</h1>
      <p className="muted small">Bản MVP chưa thu tiền. Giá và hạn mức đang là giả định, chờ chốt.</p>
      {PLANS.map((p) => (
        <div key={p.name} className="card" style={p.hot ? { borderColor: "var(--blue)", borderWidth: 2 } : undefined}>
          <div className="row between"><h3 style={{ marginBottom: 0 }}>{p.name}</h3>{p.hot && <span className="chip">Dùng thử 7 ngày</span>}</div>
          <p style={{ margin: "6px 0" }}><span className="price">{p.price}</span> <span className="small muted">{p.note}</span></p>
          <ul className="landing-list small">{p.feats.map((f) => <li key={f}>{f}</li>)}</ul>
          {p.price !== "0đ" && <button className="btn block" disabled style={{ marginTop: 10 }}>Sắp mở</button>}
        </div>
      ))}
    </Shell>
  );
}
