import fs from "node:fs/promises";
import path from "node:path";
import { currentUser } from "@/lib/auth";
import { createClaudeToken } from "@/lib/claudeTokens";
import { buildExtension } from "@/lib/claudeExtension";
import { appBase, foreignOrigin } from "@/lib/origin";

export const dynamic = "force-dynamic";

/** Tải tệp kết nối Claude (.mcpb) có sẵn địa chỉ app và mã riêng của người đang đăng nhập. */
export async function POST(req: Request) {
  if (foreignOrigin(req)) return new Response("Không có quyền", { status: 403 });
  const u = await currentUser();
  if (!u) return new Response("Bạn cần đăng nhập", { status: 401 });
  const dir = path.join(process.cwd(), "mcp");
  const [server, core] = await Promise.all(["server.mjs", "core.mjs"].map((f) => fs.readFile(path.join(dir, f), "utf8")));
  const file = buildExtension({ url: appBase(req), token: createClaudeToken(u.id), server, core });
  return new Response(new Uint8Array(file), {
    headers: { "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="chang-english.mcpb"', "Cache-Control": "no-store" },
  });
}
