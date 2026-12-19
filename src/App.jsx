import { useEffect, useMemo, useState } from "react";
import { useWorks } from "./useWorks.js";
import WorkCard from "./WorkCard.jsx";
import WorkPage from "./WorkPage.jsx";
import { useHashRoute } from "./useHashRoute.js";

function initialTag() {
  return new URLSearchParams(location.search).get("tag") || "";
}

export default function App() {
  const { loading, error, data } = useWorks();
  const [active, setActive] = useState(initialTag);
  const route = useHashRoute();

  const owner = data?.owner;
  const works = data?.works ?? [];

  // 分類：統計所有作品的 tag，數量多的排前面
  const tags = useMemo(() => {
    const counts = new Map();
    works.forEach((w) => w.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [works]);

  const shown = active ? works.filter((w) => w.tags.includes(active)) : works;

  const ownerName = owner?.name || owner?.login || "作品集";
  const current = route ? works.find((w) => w.name === route) : null;

  useEffect(() => {
    if (!current) document.title = `${ownerName} · 作品集`;
  }, [ownerName, current]);

  if (current) {
    return (
      <>
        <WorkPage work={current} ownerName={ownerName} />
        <footer className="site-footer">{ownerName} · 作品集</footer>
      </>
    );
  }

  function selectTag(t) {
    setActive(t);
    const url = new URL(location.href);
    t ? url.searchParams.set("tag", t) : url.searchParams.delete("tag");
    history.replaceState(null, "", url);
  }

  return (
    <>
      <header className="site-header">
        {owner?.avatar && <img className="avatar" src={owner.avatar} alt="" />}
        <div>
          <h1><a href="#/">{ownerName}</a></h1>
          {owner?.bio && <p className="bio">{owner.bio}</p>}
        </div>
        {owner?.url && <a className="gh-link" href={owner.url}>GitHub</a>}
      </header>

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
        {loading && <p className="status">載入中…</p>}
        {error && <p className="status">作品資料載入失敗。</p>}
        {!loading && !error && shown.length === 0 && (
          <p className="status">還沒有作品。在 repo 加上 topic「portfolio」就會出現在這裡。</p>
        )}
        <ul className="grid">
          {shown.map((w) => <WorkCard key={w.name} work={w} />)}
        </ul>
      </main>

      <footer className="site-footer">
        {data?.generatedAt && <>最後更新：{new Date(data.generatedAt).toLocaleString("zh-TW")}</>}
      </footer>
    </>
  );
}
