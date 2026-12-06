import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import { currentUser } from "@/lib/auth";
import { STAGES } from "@/content/stages";

export default async function Landing() {
  if (await currentUser()) redirect("/today");
  return (
    <Shell nav={false}>
      <section className="hero">
        <span className="chip">Từ 0 đến IELTS 8.5+</span>
        <h1 style={{ marginTop: 14 }}>Học tiếng Anh theo từng chặng, mỗi ngày 15 phút</h1>
        <p className="muted">Dành cho người đi làm bận rộn. Làm bài xếp chặng để bắt đầu đúng chỗ, không học lại cái đã biết.</p>
        <div className="stack" style={{ marginTop: 20 }}>
          <Link href="/signup" className="btn block">Bắt đầu miễn phí</Link>
          <Link href="/login" className="btn ghost block">Tôi đã có tài khoản</Link>
        </div>
      </section>
      <div className="card">
        <h3>Bạn sẽ có</h3>
        <ul className="landing-list">
          <li>Bài xếp chặng thích ứng, khoảng 10 phút</li>
          <li>Lộ trình 8 chặng rõ ràng, biết mình đang ở đâu</li>
          <li>Bài học ngắn, giải thích bằng tiếng Việt, ví dụ công sở</li>
          <li>Bài tập chấm ngay, lỗi sai tự vào Sổ lỗi để luyện lại</li>
          <li>Ôn từ vựng đúng lúc sắp quên</li>
          <li>Kiểm tra cuối chặng để lên chặng</li>
        </ul>
      </div>
      <div className="card">
        <h3>8 chặng</h3>
        {STAGES.map((s) => (
          <div key={s.id} className="row between small" style={{ padding: "6px 0" }}>
            <span>{s.name}</span><span className="muted">{s.level} · {s.band}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}
