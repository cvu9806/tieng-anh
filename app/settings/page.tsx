import Link from "next/link";
import Shell from "@/components/Shell";
import GoalsForm from "@/components/GoalsForm";
import { requireUser } from "@/lib/auth";
import { logout, updateProfile } from "../actions";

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
      <GoalsForm defaults={u} back="settings" />
      <form action={logout} style={{ marginTop: 20 }}>
        <button className="btn ghost block">Đăng xuất</button>
      </form>
    </Shell>
  );
}
