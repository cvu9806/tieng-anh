import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { MAX_AUDIO_BYTES, saveRecording } from "@/lib/audioStore";
import { hit, isLimited } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const KINDS = new Set(["read", "answer", "mock", "weekly"]);
const num = (v: FormDataEntryValue | null) => (v == null || v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : null);

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  const rl = `rec:${u.id}`;
  if (isLimited(rl, 120, 60 * 60 * 1000)) return NextResponse.json({ error: "Gửi quá nhiều bản ghi, thử lại sau" }, { status: 429 });
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("audio");
  if (!fd || !(file instanceof Blob)) return NextResponse.json({ error: "Thiếu file ghi âm" }, { status: 400 });
  if (file.size === 0 || file.size > MAX_AUDIO_BYTES) return NextResponse.json({ error: "File ghi âm rỗng hoặc quá lớn" }, { status: 413 });
  const mime = (file.type || "audio/webm").split(";")[0];
  if (!mime.startsWith("audio/")) return NextResponse.json({ error: "Không phải file âm thanh" }, { status: 415 });
  const kind = String(fd.get("kind") ?? "");
  const ref = String(fd.get("ref") ?? "").slice(0, 500);
  if (!KINDS.has(kind) || !ref) return NextResponse.json({ error: "Thiếu thông tin bản ghi" }, { status: 400 });
  hit(rl, 60 * 60 * 1000);
  const id = await saveRecording(u.id, new Uint8Array(await file.arrayBuffer()), {
    kind, ref, mime: file.type || mime,
    secs: num(fd.get("secs")), transcript: String(fd.get("transcript") ?? "").slice(0, 3000) || null,
    band: num(fd.get("band")), score: num(fd.get("score")),
  });
  return NextResponse.json({ id });
}
