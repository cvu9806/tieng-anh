import Shell from "@/components/Shell";
import { requireUser } from "@/lib/auth";
import GoalsForm from "@/components/GoalsForm";

export default async function Onboarding() {
  const u = await requireUser({ onboarded: false, placed: false });
  return (
    <Shell nav={false}>
      <span className="tag">Bước 1/2</span>
      <h1 style={{ marginTop: 6 }}>Chào {u.name}, mục tiêu của bạn là gì?</h1>
      <p className="muted">Mình dùng thông tin này để chia lượng bài mỗi ngày. Bạn đổi lại được bất cứ lúc nào.</p>
      <GoalsForm />
    </Shell>
  );
}

