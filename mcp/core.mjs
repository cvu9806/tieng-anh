// Phần chung của máy chủ MCP: danh sách công cụ và cách trả lời JSON-RPC.
// Dùng ở hai nơi: /api/mcp trong app, và mcp/server.mjs chạy trên máy người dùng (đóng gói trong tệp .mcpb).
// Tệp này không được import gì từ app, vì nó được chép nguyên vào tệp .mcpb.

export const SERVER_INFO = { name: "chang-english", title: "Chặng · Học tiếng Anh", version: "1.0.0" };
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

export const ERROR_TYPE_IDS = ["s_es", "agreement", "tense", "article", "preposition", "word_order", "word_form", "spelling", "listening", "vocab", "grammar"];

export const INSTRUCTIONS = [
  "Chặng là web học tiếng Anh từ 0 đến IELTS 8.5+ mà người dùng đang học. Người dùng là người Việt đi làm: trả lời bằng tiếng Việt, ví dụ gắn với công việc.",
  "Khi họ hỏi hôm nay học gì hoặc học tới đâu, gọi get_today_plan rồi nêu việc tiếp theo kèm link.",
  "Khi họ muốn luyện lỗi hay sai, gọi get_mistakes rồi soạn câu mới cùng loại lỗi, không chép lại nguyên câu cũ. Hỏi từng câu, chờ họ trả lời rồi mới chữa.",
  "Khi họ muốn luyện Viết, gọi get_writing_tasks để lấy đề. Để họ tự viết trước, đừng viết hộ. Khi có bài thì chấm đúng thực lực theo 4 tiêu chí IELTS Writing, rồi gọi save_writing_feedback để lưu bài và nhận xét về app.",
].join("\n");

const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS = [
  {
    name: "get_today_plan",
    title: "Kế hoạch học hôm nay",
    description: "Lấy kế hoạch học hôm nay của người dùng trong app Chặng: từng việc cần làm (đã xong chưa, mấy phút, link mở), chặng đang học, chuỗi ngày, số phút đã học và mục tiêu tuần.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READ,
  },
  {
    name: "get_mistakes",
    title: "Sổ lỗi",
    description: "Lấy Sổ lỗi của người dùng: các loại lỗi hay gặp nhất và từng câu làm sai chưa sửa xong (câu hỏi, câu đã trả lời, đáp án đúng, giải thích). Dùng để soạn bài luyện đúng lỗi họ hay sai.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 30, description: "Số câu tối đa, mặc định 10" },
        type: { type: "string", enum: ERROR_TYPE_IDS, description: "Chỉ lấy một loại lỗi" },
        due_only: { type: "boolean", description: "Chỉ lấy lỗi đến hạn ôn hôm nay" },
      },
      additionalProperties: false,
    },
    annotations: READ,
  },
  {
    name: "get_writing_tasks",
    title: "Đề Viết",
    description: "Lấy các đề Viết hợp chặng của người dùng (mã đề, đề bài, số từ tối thiểu, gợi ý, đã làm chưa) để họ chọn và viết ngay trong Claude.",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "integer", minimum: 1, maximum: 20, description: "Số đề tối đa, mặc định 6" } },
      additionalProperties: false,
    },
    annotations: READ,
  },
  {
    name: "save_writing_feedback",
    title: "Lưu bài Viết đã chấm",
    description: "Lưu bài Viết của người dùng cùng band và nhận xét của bạn vào app Chặng. Chỉ gọi khi bài do người dùng tự viết và bạn đã chấm xong. Gửi nguyên văn bài của họ, không gửi bản đã sửa. Lưu lại cùng một bài sẽ cập nhật nhận xét cũ.",
    inputSchema: {
      type: "object",
      properties: {
        prompt_id: { type: "string", description: "Mã đề từ get_writing_tasks. Bỏ trống nếu đề không lấy từ app" },
        task: { type: "string", maxLength: 2000, description: "Đề bài, bắt buộc khi không có prompt_id" },
        text: { type: "string", minLength: 1, maxLength: 8000, description: "Nguyên văn bài viết của người dùng" },
        band_low: { type: "number", minimum: 0, maximum: 9, multipleOf: 0.5, description: "Band ước tính thấp nhất" },
        band_high: { type: "number", minimum: 0, maximum: 9, multipleOf: 0.5, description: "Band ước tính cao nhất" },
        criteria: {
          type: "array", minItems: 1, maxItems: 6,
          description: "Nhận xét theo từng tiêu chí, thường là 4 tiêu chí IELTS Writing",
          items: {
            type: "object",
            properties: {
              name: { type: "string", maxLength: 80 },
              note: { type: "string", maxLength: 600, description: "Nhận xét ngắn bằng tiếng Việt" },
              ok: { type: "boolean", description: "true nếu tiêu chí này đạt so với chặng của người dùng" },
            },
            required: ["name", "note", "ok"],
            additionalProperties: false,
          },
        },
        suggestions: { type: "array", maxItems: 8, items: { type: "string", maxLength: 600 }, description: "Lỗi quan trọng và cách sửa, mỗi mục một ý" },
      },
      required: ["text", "band_low", "band_high", "criteria", "suggestions"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
export const rpcError = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
export const toolText = (text, isError = false) => ({ content: [{ type: "text", text }], ...(isError ? { isError: true } : {}) });

/**
 * Trả lời một tin nhắn JSON-RPC. Trả về null khi không cần trả lời (thông báo).
 * callTool(name, args) trả về kết quả MCP ({ content, isError? }).
 */
export async function handleRpc(msg, callTool) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0") return rpcError(null, -32600, "Yêu cầu không hợp lệ");
  const { id, method, params } = msg;
  if (typeof method !== "string") return "result" in msg || "error" in msg ? null : rpcError(id ?? null, -32600, "Yêu cầu không hợp lệ");
  if (id === undefined || id === null) return null;
  switch (method) {
    case "initialize": {
      const asked = params?.protocolVersion;
      return ok(id, {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS });
    case "tools/call": {
      const name = params?.name;
      if (!TOOLS.some((t) => t.name === name)) return rpcError(id, -32602, `Không có công cụ "${name}"`);
      try {
        return ok(id, await callTool(name, params.arguments ?? {}));
      } catch (e) {
        console.error(`MCP ${name}:`, e);
        return ok(id, toolText("App gặp lỗi khi xử lý, thử lại sau.", true));
      }
    }
    default:
      return rpcError(id, -32601, `Không hỗ trợ ${method}`);
  }
}
