"use client";
import { useEffect, useState } from "react";
import type { MicProblem } from "@/lib/client/mic";

function Detect({ host }: { host: string }) {
  return <code style={{ wordBreak: "break-all" }}>{host}</code>;
}

/** Hướng dẫn cụ thể khi không dùng được micro. Không có vấn đề thì không hiện gì. */
export default function MicHelp({ problem }: { problem: MicProblem | null }) {
  const [origin, setOrigin] = useState("");
  const [ios, setIos] = useState(false);
  useEffect(() => {
    setOrigin(window.location.origin);
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent));
  }, []);
  if (!problem) return null;

  if (problem === "no-speech" || problem === "other") {
    return <div className="error" role="status" style={{ marginTop: 12 }}>Máy chưa nghe thấy gì. Nói to và gần micro hơn, rồi bấm thử lại.</div>;
  }
  if (problem === "shared-mic") {
    return <div className="card small" role="status" style={{ marginTop: 12 }}>Máy này không cho vừa ghi âm vừa đổi giọng nói thành chữ. Bản ghi âm vẫn được giữ: nói xong bấm Dừng, rồi gõ lại câu trả lời vào ô bên dưới. Muốn máy tự ghi chữ thì tắt “Lưu ghi âm”.</div>;
  }
  if (problem === "network") {
    return <div className="error" role="status" style={{ marginTop: 12 }}>Nhận dạng giọng nói của trình duyệt cần có mạng internet. Kiểm tra kết nối rồi thử lại.</div>;
  }

  return (
    <div className="card orange mic-help" role="status" style={{ marginTop: 12 }}>
      {problem === "insecure" && (
        <>
          <h3>🔒 Micro bị chặn vì trang đang mở bằng http</h3>
          <p className="small">
            Trình duyệt chỉ cho dùng micro trên trang <b>https</b> hoặc <b>localhost</b>. Bạn đang mở <Detect host={origin} />, nên Chrome và Safari tự chặn micro, kể cả khi bạn đã cho phép.
          </p>
          <ol className="small" style={{ paddingLeft: 18, marginBottom: 8 }}>
            <li>Khi web được đưa lên mạng với địa chỉ https, lỗi này tự hết.</li>
            <li>Đang chạy thử trên máy tính: mở <code>http://localhost:3100</code> trên chính máy đó thì micro dùng được.</li>
            <li>Muốn thử trên điện thoại: trên máy tính chạy <code>npm run dev:https</code>, rồi trên điện thoại mở <code>https://&lt;IP máy tính&gt;:3100</code>. Trình duyệt sẽ cảnh báo chứng chỉ thử: bấm <b>Nâng cao → Tiếp tục</b>.</li>
            {!ios && <li>Riêng Chrome Android: mở <code>chrome://flags</code>, tìm <b>Insecure origins treated as secure</b>, thêm <code>{origin || "http://IP:3100"}</code>, chọn Enabled rồi khởi động lại Chrome.</li>}
          </ol>
        </>
      )}
      {problem === "denied" && (
        <>
          <h3>🎙️ Bạn chưa cho trang dùng micro</h3>
          {ios ? (
            <ol className="small" style={{ paddingLeft: 18, marginBottom: 8 }}>
              <li>Trong Safari, bấm <b>aA</b> ở thanh địa chỉ → <b>Cài đặt trang web</b> → <b>Micrô</b> → <b>Cho phép</b>.</li>
              <li>Hoặc vào <b>Cài đặt</b> của iPhone → <b>Safari</b> → <b>Micrô</b> → <b>Cho phép</b>.</li>
              <li>Tải lại trang rồi bấm ghi âm lần nữa.</li>
            </ol>
          ) : (
            <ol className="small" style={{ paddingLeft: 18, marginBottom: 8 }}>
              <li>Bấm biểu tượng bên trái thanh địa chỉ (ổ khóa hoặc nút cài đặt).</li>
              <li>Chọn <b>Quyền</b> hoặc <b>Cài đặt trang web</b> → <b>Micrô</b> → <b>Cho phép</b>.</li>
              <li>Tải lại trang rồi bấm ghi âm lần nữa.</li>
            </ol>
          )}
        </>
      )}
      {problem === "no-mic" && (
        <>
          <h3>🎙️ Không tìm thấy micro</h3>
          <p className="small">Kiểm tra tai nghe hoặc micro đã cắm chưa, và không có ứng dụng khác (Zoom, Teams) đang giữ micro.</p>
        </>
      )}
      {problem === "unsupported" && (
        <>
          <h3>🌐 Trình duyệt này chưa nhận được giọng nói</h3>
          <p className="small">Hãy dùng <b>Chrome</b> (Android, máy tính) hoặc <b>Safari</b> (iPhone, iOS 14.5 trở lên). Firefox và một số trình duyệt trong ứng dụng (Zalo, Facebook) chưa hỗ trợ.</p>
        </>
      )}
      <p className="tiny muted" style={{ marginBottom: 0 }}>Trong lúc chờ, bạn vẫn luyện được: nói to câu trả lời, rồi gõ lại vào ô bên dưới để được nhận xét.</p>
    </div>
  );
}
