import VoiceSettings from "@/components/VoiceSettings";
import ClaudeConnect from "@/components/ClaudeConnect";
import Link from "next/link";
import Shell from "@/components/Shell";
import GoalsForm from "@/components/GoalsForm";
import { requireUser } from "@/lib/auth";
import { logout, setEmailReminders, updateProfile } from "../actions";
import { isAdmin } from "@/lib/admin";

export default async function Settings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const u = await requireUser();
  const saved = !!(await searchParams).saved;
  return (
    <Shell>
      <div className="topbar"><Link href="/progress" className="back">← Tiến bộ</Link></div>
      <h1>Cài đặt</h1>
      {saved && <div className="ok">Đã lưu.</div>}
      <form action={updateProfile} className="card">
        <div className="field"><label htmlFor="name">Tên</label><input id="name" name="name" defaultValue={u.name} /></div>
        <p className="small muted" style={{ marginTop: 10 }}>Email: {u.email}</p>
        <button className="btn ghost block">Lưu tên</button>
      </form>
      <h2 style={{ marginTop: 20 }}>Mục tiêu</h2>
      <GoalsForm defaults={u} back="settings" stage={u.stage ?? 0} />
      <div style={{ marginTop: 20 }}><VoiceSettings /></div>
      <h2 style={{ marginTop: 20 }}>Nhắc học</h2>
      <div className="card stack">
        <p className="small" style={{ marginBottom: 0 }}>Giờ nhắc hiện tại: <b>{u.reminder_time ?? "21:00"}</b> (đổi ở phần Mục tiêu bên trên).</p>
        <a href="/reminder.ics" className="btn ghost block">📅 Thêm lịch nhắc hằng ngày vào điện thoại</a>
        <p className="tiny muted" style={{ marginBottom: 0 }}>Mở tệp vừa tải để thêm vào Lịch (iPhone, Android, Google Calendar). Điện thoại sẽ báo đúng giờ mỗi ngày.</p>
        <form action={setEmailReminders} className="row between">
          <span className="small">Email nhắc khi tới giờ mà chưa học: <b>{u.email_reminders ? "Đang bật" : "Đang tắt"}</b></span>
          {!u.email_reminders && <input type="hidden" name="on" value="1" />}
          <button className="btn ghost sm">{u.email_reminders ? "Tắt" : "Bật"}</button>
        </form>
      </div>
      <h2 style={{ marginTop: 20 }}>Kết nối Claude</h2>
      <ClaudeConnect userId={u.id} />
      {isAdmin(u) && <Link href="/admin" className="btn ghost block" style={{ marginTop: 20 }}>Trang quản trị</Link>}
      <form action={logout} style={{ marginTop: 20 }}>
        <button className="btn ghost block">Đăng xuất</button>
      </form>
    </Shell>
  );
}
