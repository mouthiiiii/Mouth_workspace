"use client";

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

export default function Sidebar({ owner }) {
  const pathname = usePathname();
  const name = owner?.name || owner?.login || "Mouth";

  return (
    <aside className="sidebar">
      <Link href="/" className="sidebar-brand">
        {owner?.avatar && <img className="sidebar-avatar" src={owner.avatar} alt="" />}
        <span>{name}</span>
      </Link>

      <nav className="sidebar-nav" aria-label="主選單">
        {NAV.filter((item) => !item.hidden).map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link${active ? " active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
