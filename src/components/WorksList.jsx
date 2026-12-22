"use client";

import { useEffect, useMemo, useState } from "react";
import WorkCard from "./WorkCard.jsx";

// 分類篩選＋作品列表。選到的分類記在網址 ?tag=，可以直接分享。
export default function WorksList({ works }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    setActive(new URLSearchParams(location.search).get("tag") || "");
  }, []);

  // 分類：統計所有作品的 tag，數量多的排前面
  const tags = useMemo(() => {
    const counts = new Map();
    works.forEach((w) => w.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [works]);

  const shown = active ? works.filter((w) => w.tags.includes(active)) : works;

  function selectTag(t) {
    setActive(t);
    const url = new URL(location.href);
    t ? url.searchParams.set("tag", t) : url.searchParams.delete("tag");
    history.replaceState(history.state, "", url);
  }

  return (
    <>
      {tags.length > 0 && (
        <nav className="filters" aria-label="分類篩選">
          <button type="button" aria-pressed={active === ""} onClick={() => selectTag("")}>
            全部 ({works.length})
          </button>
          {tags.map(([t, n]) => (
            <button key={t} type="button" aria-pressed={active === t} onClick={() => selectTag(t)}>
              {t} ({n})
            </button>
          ))}
        </nav>
      )}

      <main>
        {shown.length === 0 && (
          <p className="status">還沒有作品。在 repo 加上 topic「portfolio」就會出現在這裡。</p>
        )}
        <ul className="grid">
          {shown.map((w) => <WorkCard key={w.name} work={w} />)}
        </ul>
      </main>
    </>
  );
}
