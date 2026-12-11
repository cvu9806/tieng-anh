import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { all, one, run } from "./db";

/**
 * Nơi cất file ghi âm. Thông tin bản ghi (ai, câu nào, band) luôn ở bảng recordings;
 * còn nội dung âm thanh nằm ở "kho" chọn bằng biến AUDIO_STORE:
 *  - "db" (mặc định): bảng audio_blobs, cùng file cơ sở dữ liệu. Không cần cấu hình thêm,
 *    và khi chuyển cơ sở dữ liệu (vd sang Turso) thì âm thanh đi theo.
 *  - "fs": thư mục AUDIO_DIR (mặc định ./data/audio). Hợp với máy chủ có ổ đĩa giữ lâu dài (Volume Railway, VPS).
 * Sau này thêm kho dịch vụ lưu file (S3, Cloudflare R2...) chỉ cần viết thêm một AudioStore.
 */
export interface AudioStore {
  put(key: string, data: Uint8Array): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  remove(key: string): Promise<void>;
}

const dbStore: AudioStore = {
  async put(key, data) { run("INSERT OR REPLACE INTO audio_blobs (key, data) VALUES (?, ?)", key, data); },
  async get(key) {
    const r = one<{ data: Uint8Array }>("SELECT data FROM audio_blobs WHERE key = ?", key);
    return r ? new Uint8Array(r.data) : null;
  },
  async remove(key) { run("DELETE FROM audio_blobs WHERE key = ?", key); },
};

function fsStore(dir: string): AudioStore {
  const file = (key: string) => path.join(dir, key.replace(/[^a-zA-Z0-9_-]/g, ""));
  return {
    async put(key, data) { await mkdir(dir, { recursive: true }); await writeFile(file(key), data); },
    async get(key) { try { return new Uint8Array(await readFile(file(key))); } catch { return null; } },
    async remove(key) { await unlink(file(key)).catch(() => {}); },
  };
}

export function audioStore(): AudioStore {
  return process.env.AUDIO_STORE === "fs" ? fsStore(process.env.AUDIO_DIR || path.join(process.cwd(), "data", "audio")) : dbStore;
}

export const MAX_AUDIO_BYTES = 3 * 1024 * 1024; // ~ 10 phút giọng nói ở 32 kbps
export const KEEP_PER_USER = 100;

export type RecordingMeta = {
  id: number; user_id: number; kind: string; ref: string; transcript: string | null; band: number | null; score: number | null;
  mime: string; size: number; secs: number | null; storage_key: string; created_at: string;
};

export async function saveRecording(userId: number, data: Uint8Array, meta: { kind: string; ref: string; mime: string; secs: number | null; transcript?: string | null; band?: number | null; score?: number | null }) {
  const key = `${userId}-${Date.now()}-${randomBytes(6).toString("hex")}`;
  await audioStore().put(key, data);
  const r = run(
    "INSERT INTO recordings (user_id, kind, ref, transcript, band, score, mime, size, secs, storage_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    userId, meta.kind, meta.ref, meta.transcript ?? null, meta.band ?? null, meta.score ?? null, meta.mime, data.byteLength, meta.secs, key);
  await prune(userId);
  return Number(r.lastInsertRowid);
}

/** Giữ tối đa KEEP_PER_USER bản ghi mới nhất cho mỗi người, xóa bản cũ hơn. Bản ghi của Bài nộp tuần được giữ lại (hồ sơ tiến bộ). */
async function prune(userId: number) {
  const old = all<{ id: number; storage_key: string }>(
    "SELECT id, storage_key FROM recordings WHERE user_id = ? AND kind != 'weekly' ORDER BY id DESC LIMIT -1 OFFSET ?", userId, KEEP_PER_USER);
  for (const r of old) await deleteRecording(userId, r.id);
}

export function recordingOf(userId: number, id: number) {
  return one<RecordingMeta>("SELECT * FROM recordings WHERE id = ? AND user_id = ?", id, userId);
}

export async function deleteRecording(userId: number, id: number) {
  const r = recordingOf(userId, id);
  if (!r) return false;
  await audioStore().remove(r.storage_key);
  run("DELETE FROM recordings WHERE id = ?", id);
  return true;
}
