import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import AuthForm from "@/components/AuthForm";
import { login } from "../actions";
import { currentUser } from "@/lib/auth";

export default async function LoginPage() {
  if (await currentUser()) redirect("/today");
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/" className="back">← Trang đầu</Link></div>
      <h1>Chào bạn quay lại</h1>
      <p className="muted">Chuỗi ngày học đang chờ bạn.</p>
      <AuthForm action={login} mode="login" />
      <p className="center small" style={{ marginTop: 16 }}><Link href="/forgot">Quên mật khẩu?</Link></p>
      <p className="center small" style={{ marginTop: 8 }}>Chưa có tài khoản? <Link href="/signup">Đăng ký miễn phí</Link></p>
    </Shell>
  );
}
