import { claudeTokens } from "@/lib/claudeTokens";
import { revokeClaude } from "@/app/claudeActions";

const vnDay = (utc: string) => new Date(Date.parse(utc.replace(" ", "T") + "Z") + 7 * 3600_000).toISOString().slice(0, 10).split("-").reverse().join("/");

/** Thẻ "Kết nối Claude" ở trang Cài đặt: tải tệp cài vào Claude Desktop và thu hồi kết nối cũ. */
export default function ClaudeConnect({ userId }: { userId: number }) {
  const list = claudeTokens(userId);
  return (
    <div className="card stack">
      <p className="small" style={{ marginBottom: 0 }}>Hỏi Claude hôm nay học gì, luyện đúng lỗi hay sai, viết bài rồi lưu nhận xét về đây. Dùng gói Claude của bạn, không cần API key.</p>
      <ol className="small" style={{ marginBottom: 0, paddingLeft: 18 }}>
        <li>Bấm nút bên dưới để tải tệp <b>chang-english.mcpb</b>.</li>
        <li>Mở tệp bằng Claude trên máy tính rồi bấm <b>Install</b>. Nếu tệp không tự mở: trong Claude vào Settings → Extensions → Advanced settings → Install Extension.</li>
        <li>Hỏi Claude: “Hôm nay tôi học gì trong app Chặng?”</li>
      </ol>
      <form action="/api/mcp/extension" method="post"><button className="btn block">Tải tệp kết nối Claude</button></form>
      <p className="tiny muted" style={{ marginBottom: 0 }}>Tệp chứa mã riêng của tài khoản bạn, đừng gửi cho người khác. App phải đang chạy thì Claude mới lấy được dữ liệu.</p>
      {list.map((t) => (
        <form key={t.id} action={revokeClaude} className="row between">
          <span className="small">Kết nối tạo {vnDay(t.created_at)} · {t.last_used_at ? `dùng gần nhất ${vnDay(t.last_used_at)}` : "chưa dùng"}</span>
          <input type="hidden" name="id" value={t.id} />
          <button className="btn ghost sm">Thu hồi</button>
        </form>
      ))}
    </div>
  );
}
