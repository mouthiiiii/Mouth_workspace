"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { safeUrl } from "../lib/safeUrl.js";
import SkillChart from "./SkillChart.jsx";
import { track } from "../lib/analytics.js";

// 技術棧地圖：依分類分區，每項技術是一顆泡泡，用得越多越大。
// 點選泡泡後在旁邊列出用到它的作品；選到的技術記在網址 ?tech=，可以直接分享。
export default function SkillMap({ skills, works }) {
  const { categories, techs } = skills;
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("chart"); // chart：泡泡圖；list：分類列表（也是圖表的文字版）

  // 手機螢幕太窄，泡泡圖的字會小到看不清楚 → 預設改用列表（仍可切回圖表）
  useEffect(() => {
    if (window.matchMedia("(max-width: 640px)").matches) setView("list");
  }, []);

  useEffect(() => {
    const id = new URLSearchParams(location.search).get("tech");
    if (id && techs.some((t) => t.id === id)) setSelected(id);
  }, [techs]);

  const max = useMemo(() => Math.max(1, ...techs.map((t) => t.count)), [techs]);
  const current = techs.find((t) => t.id === selected);
  // 卡片關閉時保留最後一筆內容，讓退場動畫播完才清空
  const [shown, setShown] = useState(null);
  useEffect(() => {
    if (current) setShown(current);
  }, [current]);

  // Esc 關閉卡片
  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => e.key === "Escape" && select(selected);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function select(id) {
    const next = id === selected ? null : id;
    if (next) track("技術棧-點技術", { tech: next, view });
    setSelected(next);
    const url = new URL(location.href);
    next ? url.searchParams.set("tech", next) : url.searchParams.delete("tech");
    history.replaceState(history.state, "", url);
  }

  if (techs.length === 0) {
    return <p className="status">還沒有技術資料。部署時 Actions 會自動產生。</p>;
  }

  return (
    <>
    <div className="skill-view" role="group" aria-label="顯示方式">
      <button type="button" aria-pressed={view === "chart"} onClick={() => setView("chart")}>圖表</button>
      <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>列表</button>
    </div>
    <div className="skill-layout">
      {view === "chart" ? (
        <SkillChart categories={categories} techs={techs} selected={selected} onSelect={select} />
      ) : (
      <div className="skill-map">
        {categories.map((cat) => (
          <section key={cat} className="skill-region" aria-label={cat}>
            <h2>{cat}</h2>
            <ul className="skill-bubbles">
              {techs
                .filter((t) => t.category === cat)
                .map((t) => {
                  // 0～1：決定泡泡大小，用平方根讓差距不會太誇張
                  const weight = t.count ? Math.sqrt(t.count / max) : 0;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        className={`skill-bubble${t.count ? "" : " is-extra"}${t.id === selected ? " is-selected" : ""}${selected && t.id !== selected ? " is-dim" : ""}`}
                        style={{ "--w": weight, "--c": t.color || "var(--primary-300)" }}
                        aria-pressed={t.id === selected}
                        onClick={() => select(t.id)}
                      >
                        <span className="skill-dot" aria-hidden="true" />
                        {t.name}
                        <span className="skill-count">{t.count || "實務"}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
      )}
    </div>

      {/* 技術說明卡：固定在畫面右下角，選了技術才滑進來 */}
      <aside
        className={`skill-detail${current ? " is-open" : ""}`}
        aria-label={shown ? `${shown.name} 的說明` : undefined}
        aria-hidden={!current}
        inert={!current}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && !current) setShown(null);
        }}
      >
        {shown && (
          <>
            <header className="skill-detail-head">
              <div>
                <p className="skill-detail-cat">{shown.category}</p>
                <h2>{shown.name}</h2>
              </div>
              <button type="button" className="skill-detail-close" aria-label="關閉" onClick={() => select(shown.id)}>
                ×
              </button>
            </header>
            {/* key 讓切換技術時內容淡入 */}
            <div className="skill-detail-body" key={shown.id}>
              <p className="bio">
                {shown.count > 0
                  ? `用於 ${shown.works.length} 件作品${shown.repos.length ? `、${shown.repos.length} 個其他 repo` : ""}`
                  : "沒有公開作品"}
              </p>
              {shown.note && <p className="skill-note">{shown.note}</p>}

              {shown.works.length > 0 && (
                <ul className="skill-works">
                  {shown.works.map((name) => {
                    const w = works[name] || { title: name };
                    const img = safeUrl(w.image);
                    return (
                      <li key={name}>
                        <Link href={`/works/${encodeURIComponent(name)}/`} onClick={() => track("技術棧-點作品", { tech: shown.id, work: name })}>
                          {img ? <img src={img} alt="" loading="lazy" /> : <span className="skill-works-ph" />}
                          <span>{w.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {shown.repos.length > 0 && (
                <>
                  <h3>其他 repo</h3>
                  <ul className="skill-repos">
                    {shown.repos.map((r) => (
                      <li key={r.name}>
                        <a href={safeUrl(r.url)} target="_blank" rel="noopener">{r.name} ↗</a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
