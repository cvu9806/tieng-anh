import { SERVER_INFO, TOOLS } from "../mcp/core.mjs";
import { zip } from "./zip.ts";

/** Tệp .mcpb để cài vào Claude Desktop: manifest và hai tệp trong mcp/, có sẵn địa chỉ app và mã kết nối. */
export function buildExtension(o: { url: string; token: string; server: string; core: string }): Buffer {
  const manifest = {
    manifest_version: "0.3",
    name: SERVER_INFO.name,
    display_name: SERVER_INFO.title,
    version: SERVER_INFO.version,
    description: "Hỏi Claude hôm nay học gì, luyện đúng lỗi hay sai, viết bài và lưu nhận xét về app Chặng.",
    author: { name: "Chặng" },
    server: {
      type: "node",
      entry_point: "server/server.mjs",
      mcp_config: { command: "node", args: ["${__dirname}/server/server.mjs"], env: { CHANG_URL: o.url, CHANG_TOKEN: o.token } },
    },
    tools: TOOLS.map((t) => ({ name: t.name, description: t.title })),
    compatibility: { platforms: ["win32", "darwin", "linux"], runtimes: { node: ">=18.0.0" } },
  };
  return zip([
    { name: "manifest.json", data: JSON.stringify(manifest, null, 2) },
    { name: "server/server.mjs", data: o.server },
    { name: "server/core.mjs", data: o.core },
  ]);
}
