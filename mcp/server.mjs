// Máy chủ MCP chạy trên máy người dùng: Claude Desktop nói chuyện qua stdin/stdout, còn dữ liệu lấy từ app qua /api/mcp.
// Không cần cài gói nào. App chưa chạy thì Claude vẫn kết nối được và nhận lời nhắc mở app.
import { createInterface } from "node:readline";
import { handleRpc, rpcError, toolText } from "./core.mjs";

const url = (process.env.CHANG_URL || "http://localhost:3100").replace(/\/+$/, "");
const token = process.env.CHANG_TOKEN || "";

async function callTool(name, args) {
  let res;
  try {
    res = await fetch(`${url}/api/mcp`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${token}` },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (e) {
    console.error(`Không gọi được ${url}:`, e?.cause?.code ?? e?.message ?? e);
    return toolText(`Chưa gọi được app Chặng ở ${url}. Nhờ người dùng mở app (chạy "npm start" trong thư mục app) rồi thử lại.`, true);
  }
  if (res.status === 401) return toolText(`Mã kết nối không còn dùng được. Nhờ người dùng mở ${url}/settings, tải lại tệp kết nối Claude rồi cài lại.`, true);
  const body = await res.json().catch(() => null);
  if (body?.result) return body.result;
  console.error("App trả lời lạ:", res.status, body?.error?.message ?? "");
  return toolText(res.status === 404 ? "App đang chạy bản cũ chưa có phần kết nối Claude. Nhờ người dùng cập nhật app." : `App báo lỗi (${res.status}).`, true);
}

const send = (m) => { if (m) process.stdout.write(JSON.stringify(m) + "\n"); };

const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
lines.on("line", async (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return send(rpcError(null, -32700, "JSON không hợp lệ")); }
  send(await handleRpc(msg, callTool));
});
