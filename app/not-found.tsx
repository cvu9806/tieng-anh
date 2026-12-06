import Link from "next/link";
import Shell from "@/components/Shell";

export default function NotFound() {
  return (
    <Shell nav={false}>
      <div className="card center" style={{ marginTop: 60 }}>
        <h1>Không tìm thấy trang</h1>
        <Link href="/" className="btn">Về trang đầu</Link>
      </div>
    </Shell>
  );
}
