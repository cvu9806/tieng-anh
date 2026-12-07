// Tên file audio tạo sẵn cho một đoạn văn: băm FNV-1a 2 lần (32 bit, 2 hạt khác nhau) → 16 ký tự hex.
// scripts/gen_audio.py dùng đúng cách băm này. Đổi ở đây thì phải đổi ở đó.

export const normalizeForAudio = (text: string) => text.replace(/\s+/g, " ").trim();

function fnv1a(s: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function audioKey(text: string): string {
  const t = normalizeForAudio(text);
  return fnv1a(t, 0x811c9dc5).toString(16).padStart(8, "0") + fnv1a(t, 0x1b873593).toString(16).padStart(8, "0");
}
