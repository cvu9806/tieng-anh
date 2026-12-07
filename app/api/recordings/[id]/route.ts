import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { audioStore, deleteRecording, recordingOf } from "@/lib/audioStore";

export const dynamic = "force-dynamic";

/** Phát lại bản ghi. Hỗ trợ Range vì Safari cần phản hồi 206 để phát âm thanh. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await currentUser();
  if (!u) return new NextResponse(null, { status: 401 });
  const r = recordingOf(u.id, Number((await params).id));
  if (!r) return new NextResponse(null, { status: 404 });
  const data = await audioStore().get(r.storage_key);
  if (!data) return new NextResponse(null, { status: 404 });
  const total = data.byteLength;
  const headers: Record<string, string> = { "Content-Type": r.mime, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };
  const range = req.headers.get("range")?.match(/bytes=(\d*)-(\d*)/);
  if (range) {
    const start = range[1] ? Number(range[1]) : Math.max(0, total - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), total - 1) : total - 1;
    if (start >= total || start > end) return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    return new NextResponse(Buffer.from(data.subarray(start, end + 1)), {
      status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new NextResponse(Buffer.from(data), { headers: { ...headers, "Content-Length": String(total) } });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await currentUser();
  if (!u) return new NextResponse(null, { status: 401 });
  const ok = await deleteRecording(u.id, Number((await params).id));
  return ok ? NextResponse.json({ ok: true }) : new NextResponse(null, { status: 404 });
}
