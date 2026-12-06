"use client";
import { useActionState } from "react";
import { resetPassword } from "@/app/actions";

export default function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <form action={action} className="card">
      {state?.error && <div className="error" role="alert">{state.error}</div>}
      <input type="hidden" name="token" value={token} />
      <div className="field">
        <label htmlFor="password">Mật khẩu mới</label>
        <input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required />
        <p className="tiny muted" style={{ marginTop: 6 }}>Ít nhất 8 ký tự. Các phiên đăng nhập cũ sẽ bị đăng xuất.</p>
      </div>
      <button className="btn block" style={{ marginTop: 18 }} disabled={pending}>{pending ? "Đang lưu..." : "Lưu và đăng nhập"}</button>
    </form>
  );
}
