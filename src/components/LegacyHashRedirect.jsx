"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// 相容舊版（React + hash 路由）分享出去的網址：#/作品名稱 → /works/作品名稱/
const PAGES = ["works", "experience", "skills"];

export default function LegacyHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const m = location.hash.match(/^#\/(.*)$/);
    if (!m) return;
    const parts = m[1].split("/").filter(Boolean).map(decodeURIComponent);
    let to = "/";
    if (parts.length === 1 && !PAGES.includes(parts[0])) to = `/works/${encodeURIComponent(parts[0])}/`;
    else if (parts.length) to = `/${parts.map(encodeURIComponent).join("/")}/`;
    router.replace(to);
  }, [router]);

  return null;
}
