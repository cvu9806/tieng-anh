"use client";
import { useActionState } from "react";
import { requestReset } from "@/app/actions";

export default function ForgotForm() {
  const [state, action, pending] = useActionState(requestReset, undefined);
  if (state?.sent) {
    return <div className="ok">Nếu email này có tài khoản, link đặt lại mật khẩu đã được gửi. Bạn xem hộp thư (cả mục Spam) nhé.</div>;
  }
  return (
    <form action={action} className="card">
      {state?.error && <div className="error" role="alert">{state.error}</div>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <button className="btn block" style={{ marginTop: 18 }} disabled={pending}>{pending ? "Đang gửi..." : "Gửi link"}</button>
    </form>
  );
}
