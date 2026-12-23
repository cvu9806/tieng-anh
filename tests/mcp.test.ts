import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { crc32 } from "node:zlib";
import { ERROR_TYPE_IDS, handleRpc, TOOLS, toolText } from "../mcp/core.mjs";
import { ERROR_TYPES } from "../lib/errorTypes.ts";
import { InputError, parseWriting } from "../lib/mcpInput.ts";
import { buildExtension } from "../lib/claudeExtension.ts";
import { appBase, foreignOrigin } from "../lib/origin.ts";

const never = async () => { throw new Error("không được gọi"); };
const rpc = (method: string, params?: unknown, id: number | undefined = 1) => ({ jsonrpc: "2.0", id, method, params });

test("MCP: bắt tay, danh sách công cụ, phương thức lạ", async () => {
  const init = (await handleRpc(rpc("initialize", { protocolVersion: "2025-06-18" }), never))!.result as { protocolVersion: string };
  assert.equal(init.protocolVersion, "2025-06-18");
  const future = (await handleRpc(rpc("initialize", { protocolVersion: "2099-01-01" }), never))!.result as { protocolVersion: string };
  assert.equal(future.protocolVersion, "2025-11-25");
  const list = (await handleRpc(rpc("tools/list"), never))!.result as { tools: { name: string }[] };
  assert.deepEqual(list.tools.map((t) => t.name), ["get_today_plan", "get_mistakes", "get_writing_tasks", "save_writing_feedback"]);
  // Bản giao thức mới hỏi server/discover trước: phải báo "không hỗ trợ" để Claude quay về cách bắt tay cũ.
  assert.equal((await handleRpc(rpc("server/discover"), never))!.error!.code, -32601);
  assert.equal(await handleRpc({ jsonrpc: "2.0", method: "notifications/initialized" }, never), null);
  assert.equal((await handleRpc([], never))!.error!.code, -32600);
});

test("MCP: gọi công cụ, công cụ lạ, công cụ bị lỗi", async () => {
  const ok = await handleRpc(rpc("tools/call", { name: "get_mistakes", arguments: { limit: 3 } }), async (n, a) => toolText(`${n} ${JSON.stringify(a)}`));
  assert.deepEqual(ok!.result, { content: [{ type: "text", text: 'get_mistakes {"limit":3}' }] });
  assert.equal((await handleRpc(rpc("tools/call", { name: "toString" }), never))!.error!.code, -32602);
  const log = console.error;
  console.error = () => {};
  const bad = (await handleRpc(rpc("tools/call", { name: "get_mistakes" }), never))!.result as { isError?: boolean };
  console.error = log;
  assert.equal(bad.isError, true);
});

test("MCP: loại lỗi trong mô tả công cụ khớp với Sổ lỗi", () => {
  assert.deepEqual([...ERROR_TYPE_IDS].sort(), Object.keys(ERROR_TYPES).sort());
  for (const t of TOOLS) assert.ok(t.description.length > 40, t.name);
});

test("MCP: kiểm tra bài Viết đã chấm trước khi lưu", () => {
  const good = { prompt_id: "w4-task2", text: "I agree that working from home is better.", band_low: 5, band_high: 5.5, criteria: [{ name: "Task Response", note: "Rõ quan điểm", ok: true }], suggestions: ["Thêm ví dụ"] };
  const w = parseWriting(good);
  assert.equal(w.feedback.words, 8);
  assert.equal(w.feedback.source, "ai");
  assert.equal(parseWriting({ ...good, prompt_id: undefined, task: "Write about work." }).task, "Write about work.");
  for (const bad of [
    { text: "" }, { text: "too short" }, { text: "a ".repeat(5000) }, { band_low: 6 }, { band_high: 9.5 }, { band_low: 5.3 }, { band_low: "5" },
    { criteria: [] }, { criteria: [null] }, { criteria: [{ name: "x", note: "y" }] }, { suggestions: "thêm ví dụ" }, { prompt_id: undefined }, { prompt_id: 4 },
  ]) assert.throws(() => parseWriting({ ...good, ...bad }), InputError, JSON.stringify(bad));
});

test("tệp kết nối Claude là zip hợp lệ, có địa chỉ và mã", () => {
  const b = buildExtension({ url: "http://localhost:3100", token: "chang_x", server: "// á", core: "// core" });
  const files: Record<string, string> = {};
  let p = 0;
  while (b.readUInt32LE(p) === 0x04034b50) {
    const size = b.readUInt32LE(p + 18), nlen = b.readUInt16LE(p + 26);
    const data = b.subarray(p + 30 + nlen, p + 30 + nlen + size);
    assert.equal(crc32(data), b.readUInt32LE(p + 14));
    files[b.toString("utf8", p + 30, p + 30 + nlen)] = data.toString("utf8");
    p += 30 + nlen + size;
  }
  assert.deepEqual(Object.keys(files), ["manifest.json", "server/server.mjs", "server/core.mjs"]);
  assert.equal(files["server/server.mjs"], "// á");
  assert.deepEqual(JSON.parse(files["manifest.json"]).server.mcp_config.env, { CHANG_URL: "http://localhost:3100", CHANG_TOKEN: "chang_x" });
});

test("tệp chạy trên máy người dùng chỉ import nhau và module có sẵn của Node", () => {
  for (const f of ["server.mjs", "core.mjs"]) {
    const src = readFileSync(new URL(`../mcp/${f}`, import.meta.url), "utf8");
    for (const m of src.matchAll(/^import .* from "(.+)";$/gm)) assert.match(m[1], /^(node:|\.\/core\.mjs$)/);
  }
});

test("chặn yêu cầu từ trang web khác, vẫn nhận localhost và 127.0.0.1", () => {
  const req = (h: Record<string, string>) => new Request("http://localhost:3100/api/mcp", { headers: h });
  assert.equal(foreignOrigin(req({ host: "localhost:3100" })), false);
  assert.equal(foreignOrigin(req({ host: "127.0.0.1:3100", origin: "http://127.0.0.1:3100" })), false);
  assert.equal(foreignOrigin(req({ host: "localhost:3100", origin: "https://evil.example" })), true);
  assert.equal(foreignOrigin(req({ host: "localhost:3100", origin: "null" })), true);
  assert.equal(appBase(req({ host: "chang.example", "x-forwarded-proto": "https" })), "https://chang.example");
});

test("máy chủ trên máy: app chưa mở thì vẫn kết nối và nhắc mở app", async () => {
  const child = spawn(process.execPath, [new URL("../mcp/server.mjs", import.meta.url).pathname], {
    env: { ...process.env, CHANG_URL: "http://127.0.0.1:9", CHANG_TOKEN: "x" }, stdio: ["pipe", "pipe", "ignore"],
  });
  let out = "";
  child.stdout.on("data", (d) => { out += d; });
  child.stdin.write(JSON.stringify(rpc("initialize", { protocolVersion: "2025-11-25" })) + "\n");
  child.stdin.end(JSON.stringify(rpc("tools/call", { name: "get_today_plan" }, 2)) + "\n");
  assert.equal(await new Promise((r) => child.on("close", r)), 0);
  const msgs = out.trim().split("\n").map((l) => JSON.parse(l)).sort((a, b) => a.id - b.id);
  assert.equal(msgs[0].result.serverInfo.name, "chang-english");
  assert.equal(msgs[1].result.isError, true);
  assert.match(msgs[1].result.content[0].text, /mở app/);
});
