"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHOW_EXPERIENCE } from "../lib/features.js";

// 新增頁面：在 src/app/ 加資料夾和 page.jsx，再到這裡加一筆
const NAV = [
  { href: "/", label: "首頁" },
  { href: "/works/", label: "作品集" },
  { href: "/experience/", label: "經歷", hidden: !SHOW_EXPERIENCE },
  { href: "/skills/", label: "技術棧" },
];

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href.replace(/\/$/, ""));
}

// 桌機：左側固定側欄。手機／平板（≤ 860px）：上方橫條＋漢堡選單展開
export default function Sidebar({ owner }) {
  const pathname = usePathname();
  const name = owner?.name || owner?.login || "Mouth";
  const [open, setOpen] = useState(false);

  // 換頁後自動收起選單
  useEffect(() => { setOpen(false); }, [pathname]);

  // 選單打開時：Esc 關閉
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <aside className={`sidebar${open ? " is-open" : ""}`}>
      <Link href="/" className="sidebar-brand">
        {owner?.avatar && <img className="sidebar-avatar" src={owner.avatar} alt="" />}
        <span>{name}</span>
      </Link>

      <button
        type="button"
        className="sidebar-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? "關閉選單" : "開啟選單"}
        onClick={() => setOpen((v) => !v)}
      >
        <span /><span /><span />
      </button>

      <nav id="site-nav" className="sidebar-nav" aria-label="主選單">
        {NAV.filter((item) => !item.hidden).map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link${active ? " active" : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />
    </aside>
  );
}
