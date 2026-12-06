"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/today", label: "Hôm nay", icon: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" /> },
  { href: "/path", label: "Lộ trình", icon: <path d="M6 21a2 2 0 100-4 2 2 0 000 4zM18 7a2 2 0 100-4 2 2 0 000 4zM6 17V11a4 4 0 014-4h6M18 7v6a4 4 0 01-4 4H8" /> },
  { href: "/practice", label: "Luyện", icon: <path d="M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3" /> },
  { href: "/progress", label: "Tiến bộ", icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
];

const ACTIVE: Record<string, string[]> = {
  "/today": ["/today", "/review", "/mistakes"],
  "/path": ["/path", "/lesson", "/stage-test"],
  "/practice": ["/practice"],
  "/progress": ["/progress", "/settings", "/pricing"],
};

export default function BottomNav() {
  const p = usePathname();
  return (
    <nav className="bottomnav" aria-label="Điều hướng chính">
      <ul>
        {TABS.map((t) => {
          const active = ACTIVE[t.href].some((x) => p.startsWith(x));
          return (
            <li key={t.href}>
              <Link href={t.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{t.icon}</svg>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
