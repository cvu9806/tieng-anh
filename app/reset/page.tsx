import Link from "next/link";
import Shell from "@/components/Shell";
import ResetForm from "@/components/ResetForm";
import { checkResetToken } from "@/lib/reset";

export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token ?? "";
  const ok = !!token && checkResetToken(token) !== null;
  return (
    <Shell nav={false}>
      <h1>Đặt mật khẩu mới</h1>
      {ok ? <ResetForm token={token} /> : (
        <div className="card">
          <p>Link đã hết hạn hoặc đã được dùng.</p>
          <Link href="/forgot" className="btn block">Gửi link mới</Link>
        </div>
      )}
    </Shell>
  );
}
