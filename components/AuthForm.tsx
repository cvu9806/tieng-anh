"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/actions";

export default function AuthForm({
  action, mode,
}: { action: (s: FormState, fd: FormData) => Promise<FormState>; mode: "login" | "signup" }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="card">
      {state?.error && <div className="error" role="alert">{state.error}</div>}
      {mode === "signup" && (
        <div className="field">
          <label htmlFor="name">Tên của bạn</label>
          <input id="name" name="name" autoComplete="given-name" required defaultValue={state?.name} key={`n${state?.name}`} />
        </div>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} key={`e${state?.email}`} />
      </div>
      <div className="field">
        <label htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" minLength={mode === "signup" ? 8 : undefined}
          autoComplete={mode === "signup" ? "new-password" : "current-password"} required />
        {mode === "signup" && <p className="tiny muted" style={{ marginTop: 6 }}>Ít nhất 8 ký tự.</p>}
      </div>
      <button className="btn block" style={{ marginTop: 18 }} disabled={pending}>
        {pending ? "Đang xử lý..." : mode === "signup" ? "Tạo tài khoản" : "Đăng nhập"}
      </button>
    </form>
  );
}
