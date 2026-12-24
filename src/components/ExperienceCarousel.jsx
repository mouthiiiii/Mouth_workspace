"use client";

import { useEffect, useRef, useState } from "react";
import { safeUrl } from "../lib/safeUrl.js";
import { track } from "../lib/analytics.js";

// 經歷頁的縱向輪播：每一筆佔滿一個畫面高度，滑鼠滾輪／觸控／鍵盤上下切換。
// 版面：左＝年份（含時間軸）、中＝文字介紹、右＝圖片。
export default function ExperienceCarousel({ items }) {
  const scroller = useRef(null);
  const slides = useRef([]);
  const [active, setActive] = useState(0);

  // 用 IntersectionObserver 判斷目前看到哪一張
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.dataset.index));
        });
      },
      { root, threshold: 0.6 }
    );
    slides.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  // 滾輪一格就切一張（避免停在兩張中間），切換中忽略連續的滾輪事件
  const activeRef = useRef(0);
  activeRef.current = active;
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    let lock = 0;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX) || Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      const now = Date.now();
      if (now < lock) return;
      const next = activeRef.current + (e.deltaY > 0 ? 1 : -1);
      if (next < 0 || next >= items.length) return;
      lock = now + 700;
      slides.current[next]?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [items.length]);

  const go = (i, source) => {
    const n = Math.max(0, Math.min(items.length - 1, i));
    slides.current[n]?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (source) track("經歷-切換", { to: items[n].title, source });
  };

  const onKeyDown = (e) => {
    if (["ArrowDown", "PageDown"].includes(e.key)) { e.preventDefault(); go(active + 1, "鍵盤"); }
    if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(active - 1, "鍵盤"); }
    if (e.key === "Home") { e.preventDefault(); go(0, "鍵盤"); }
    if (e.key === "End") { e.preventDefault(); go(items.length - 1, "鍵盤"); }
  };

  return (
    <div className="xp">
      <div
        className="xp-scroller"
        ref={scroller}
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-roledescription="輪播"
        aria-label="經歷，按上下鍵切換"
      >
        {items.map((it, i) => (
          <Slide
            key={it.id}
            it={it}
            index={i}
            total={items.length}
            isActive={i === active}
            slideRef={(el) => (slides.current[i] = el)}
          />
        ))}
      </div>

      {/* 時間軸導覽：點年份直接跳過去 */}
      <nav className="xp-nav" aria-label="經歷時間軸">
        <button type="button" className="xp-arrow" onClick={() => go(active - 1, "箭頭")} disabled={active === 0} aria-label="上一筆">↑</button>
        <ol>
          {items.map((it, i) => (
            <li key={it.id}>
              <button
                type="button"
                className={i === active ? "is-active" : ""}
                aria-current={i === active ? "step" : undefined}
                onClick={() => go(i, "時間軸")}
              >
                <span className="xp-nav-dot" aria-hidden="true" />
                <span className="xp-nav-label">{String(it.year).split("–")[0]}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="xp-arrow" onClick={() => go(active + 1, "箭頭")} disabled={active === items.length - 1} aria-label="下一筆">↓</button>
      </nav>
    </div>
  );
}

// 單一張投影片。有 tabs 的經歷會在右上角出現標籤，切換年份／文字／圖片。
function Slide({ it, index, total, isActive, slideRef }) {
  const [tab, setTab] = useState(0);
  const tabs = it.tabs || [];
  const view = tabs.length ? { ...it, ...tabs[tab] } : it;
  const tabId = (k) => `xp-tab-${it.id}-${k}`;

  const pick = (k) => {
    setTab(k);
    track("經歷-切換標籤", { item: it.title, tab: tabs[k].label });
  };
  const onTabKey = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const k = (tab + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    pick(k);
    document.getElementById(tabId(k))?.focus();
  };

  return (
    <article
      ref={slideRef}
      data-index={index}
      className={`xp-slide${isActive ? " is-active" : ""}${tabs.length ? " has-tabs" : ""}`}
      aria-roledescription="投影片"
      aria-label={`${index + 1} / ${total}：${it.title}`}
    >
      {tabs.length > 0 && (
        <div className="xp-tabs" role="tablist" aria-label={`${it.title}的經歷`} onKeyDown={onTabKey}>
          {tabs.map((t, k) => (
            <button
              key={t.label}
              id={tabId(k)}
              type="button"
              role="tab"
              aria-selected={k === tab}
              tabIndex={k === tab ? 0 : -1}
              className={k === tab ? "is-active" : ""}
              onClick={() => pick(k)}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="xp-year" aria-hidden={!isActive}>
        <div key={tab} className="xp-swap">
          <span className="xp-kind">{view.kind}</span>
          <span className="xp-year-text">
            {/* 區間拆成兩行：起 / 迄 */}
            {String(view.year).split("–").map((part, k, arr) => (
              <span key={k} className="xp-year-line">{part}{k < arr.length - 1 ? " –" : ""}</span>
            ))}
          </span>
        </div>
      </div>

      <div className="xp-body" role={tabs.length ? "tabpanel" : undefined} aria-labelledby={tabs.length ? tabId(tab) : undefined}>
        <div key={tab} className="xp-swap">
          <h2 className="xp-title">{view.title}</h2>
          {view.role && <p className="xp-role">{view.role}</p>}
          {view.summary && <p className="xp-summary">{view.summary}</p>}
          {view.highlights?.length > 0 && (
            <ul className="xp-highlights">
              {view.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          )}
        </div>
      </div>

      <figure className="xp-media">
        <div key={tab} className="xp-swap xp-media-inner">
          {view.image && safeUrl(view.image) ? (
            <img src={safeUrl(view.image)} alt={view.imageAlt || view.title} loading={index === 0 ? "eager" : "lazy"} />
          ) : (
            <div className="xp-placeholder" role="img" aria-label={`${view.imageAlt || view.title}（照片待補）`}>
              <span>{view.kind}</span>
              <small>照片待補</small>
            </div>
          )}
        </div>
      </figure>
    </article>
  );
}
