import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

export function GET() {
  const ok = one<{ x: number }>("SELECT 1 AS x")?.x === 1;
  return Response.json({ ok }, { status: ok ? 200 : 500 });
}
