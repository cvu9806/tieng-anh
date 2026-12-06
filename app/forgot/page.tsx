import Link from "next/link";
import Shell from "@/components/Shell";
import ForgotForm from "@/components/ForgotForm";

export default function Forgot() {
  return (
    <Shell nav={false}>
      <div className="topbar"><Link href="/login" className="back">← Đăng nhập</Link></div>
      <h1>Quên mật khẩu</h1>
      <p className="muted">Nhập email bạn đã đăng ký. Mình sẽ gửi link đặt mật khẩu mới, có hạn 30 phút.</p>
      <ForgotForm />
    </Shell>
  );
}
