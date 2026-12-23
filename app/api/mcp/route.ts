import { userFromClaudeToken } from "@/lib/claudeTokens";
import { callMcpTool } from "@/lib/mcpTools";
import { appBase, foreignOrigin } from "@/lib/origin";
import { handleRpc, rpcError } from "@/mcp/core.mjs";

export const dynamic = "force-dynamic";

const MAX_BODY = 100_000;

/**
 * Máy chủ MCP (Streamable HTTP, không giữ phiên). Mỗi yêu cầu cần `Authorization: Bearer <mã kết nối>`,
 * mã nằm sẵn trong tệp kết nối tải ở trang Cài đặt.
 */
export async function POST(req: Request) {
  // Claude không gửi Origin; trang web lạ mở trong trình duyệt thì có. Chặn để không trang nào gọi được vào localhost.
  if (foreignOrigin(req)) return Response.json(rpcError(null, -32600, "Origin không hợp lệ"), { status: 403 });
  const token = /^Bearer\s+(\S+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  const user = token ? userFromClaudeToken(token) : null;
  if (!user) return Response.json(rpcError(null, -32001, "Mã kết nối không đúng hoặc đã bị thu hồi"), { status: 401, headers: { "WWW-Authenticate": "Bearer" } });
  const body = await req.text();
  if (body.length > MAX_BODY) return Response.json(rpcError(null, -32600, "Yêu cầu quá dài"), { status: 413 });
  let msg: unknown;
  try { msg = JSON.parse(body); } catch { return Response.json(rpcError(null, -32700, "JSON không hợp lệ"), { status: 400 }); }
  const base = appBase(req);
  const res = await handleRpc(msg, async (name, args) => callMcpTool(user, name, args, base));
  return res ? Response.json(res) : new Response(null, { status: 202 });
}

// Không có luồng sự kiện từ máy chủ và không giữ phiên.
const notAllowed = () => new Response(null, { status: 405, headers: { Allow: "POST" } });
export { notAllowed as GET, notAllowed as DELETE };
