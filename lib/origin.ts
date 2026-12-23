/** Địa chỉ app theo yêu cầu đang xử lý (hoặc APP_URL), không có dấu / ở cuối. */
export function appBase(req: Request): string {
  const u = new URL(req.url);
  const host = req.headers.get("host") ?? u.host;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim() || u.protocol.replace(":", "");
  return (process.env.APP_URL || `${proto}://${host}`).replace(/\/+$/, "");
}

/** Yêu cầu đến từ một trang web khác (có Origin và không trùng địa chỉ app). */
export function foreignOrigin(req: Request): boolean {
  const o = req.headers.get("origin");
  if (!o) return false;
  try {
    const host = new URL(o).host;
    return host !== (req.headers.get("host") ?? new URL(req.url).host) && host !== new URL(appBase(req)).host;
  } catch { return true; }
}
