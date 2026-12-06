import "server-only";

/**
 * Gửi email qua Resend (https://resend.com) nếu có RESEND_API_KEY và MAIL_FROM.
 * Không cấu hình thì in nội dung ra log máy chủ, để chạy thử trên máy vẫn dùng được.
 */
export async function sendMail(to: string, subject: string, text: string): Promise<"sent" | "logged"> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.log(`\n[email chưa cấu hình, in ra log] Tới: ${to}\nTiêu đề: ${subject}\n${text}\n`);
    return "logged";
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });
  if (!res.ok) {
    console.error("Gửi email lỗi:", res.status, await res.text());
    throw new Error("Không gửi được email");
  }
  return "sent";
}
