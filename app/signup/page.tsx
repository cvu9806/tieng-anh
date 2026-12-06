import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import AuthForm from "@/components/AuthForm";
import { signup } from "../actions";
import { currentUser } from "@/lib/auth";

export default async function SignupPage() {
  if (await currentUser()) redirect("/today");
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/" className="back">← Trang đầu</Link></div>
      <h1>Tạo tài khoản</h1>
      <p className="muted">Mất 30 giây. Sau đó bạn đặt mục tiêu và làm bài xếp chặng khoảng 10 phút.</p>
      <AuthForm action={signup} mode="signup" />
      <p className="center small" style={{ marginTop: 16 }}>Đã có tài khoản? <Link href="/login">Đăng nhập</Link></p>
    </Shell>
  );
}
