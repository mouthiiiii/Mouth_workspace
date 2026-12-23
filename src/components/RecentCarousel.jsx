"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { safeUrl } from "../lib/safeUrl.js";
import { track } from "../lib/analytics.js";

const AUTOPLAY_MS = 4000;

// 3D 旋轉輪播：卡片平均排在一個圓環上（rotateY），轉動整個圓環來切換。
// 自動播放；滑鼠移入、鍵盤聚焦或系統開啟「減少動態效果」時暫停。
export default function RecentCarousel({ works }) {
  const n = works.length;
  const [step, setStep] = useState(0); // 累積步數，讓圓環一直往同方向轉，不會倒轉回去
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const drag = useRef(null);
  const suppressClick = useRef(false);

  const active = ((step % n) + n) % n;
  const go = useCallback((d) => setStep((s) => s + d), []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (n < 2 || paused || reduced) return;
    const id = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [n, paused, reduced, go]);

  if (n === 0) return <p className="status">還沒有作品。</p>;

  const angle = 360 / n;

  function onPointerDown(e) {
    drag.current = { x: e.clientX };
    suppressClick.current = false;
  }
  function onPointerUp(e) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 40) {
      suppressClick.current = true;
      go(dx < 0 ? 1 : -1);
    }
  }
  function onKeyDown(e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  }

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="輪播"
      aria-label="最近更新的作品"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className="carousel-scene"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
      >
        <div
          className="carousel-ring"
          style={{ "--count": n, transform: `translateZ(calc(var(--radius-3d) * -1)) rotateY(${-step * angle}deg)` }}
        >
          {works.map((w, i) => {
            const isActive = i === active;
            return (
              <article
                key={w.name}
                className={`carousel-card${isActive ? " is-active" : ""}`}
                style={{ transform: `rotateY(${i * angle}deg) translateZ(var(--radius-3d))` }}
                aria-hidden={!isActive}
                aria-label={`${i + 1} / ${n}`}
              >
                {/* 正面：作品資訊（轉到背面時隱藏） */}
                <Link
                  className="carousel-face carousel-front"
                  href={`/works/${encodeURIComponent(w.name)}/`}
                  tabIndex={isActive ? 0 : -1}
                  draggable={false}
                  onClick={(e) => {
                    // 剛拖曳完不算點擊
                    if (suppressClick.current) { e.preventDefault(); suppressClick.current = false; return; }
                    // 點到旁邊的卡片就轉過去
                    if (!isActive) { e.preventDefault(); go(((i - active + n + 1) % n) - 1 || 1); return; }
                    track("首頁-輪播點作品", { work: w.name });
                  }}
                >
                  <div className="carousel-media">
                    {safeUrl(w.image) && <img src={safeUrl(w.image)} alt="" draggable={false} />}
                  </div>
                  <div className="carousel-body">
                    <h3>{w.title}</h3>
                    {w.description && <p>{w.description}</p>}
                    {w.updatedAt && (
                      <time dateTime={w.updatedAt}>
                        更新於 {new Date(w.updatedAt).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei" })}
                      </time>
                    )}
                  </div>
                </Link>
                {/* 背面：轉到後方時看到的是這一面（作品圖＋漸層），文字不會左右顛倒 */}
                <div className="carousel-face carousel-back" aria-hidden="true">
                  {safeUrl(w.image) && <img src={safeUrl(w.image)} alt="" draggable={false} />}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {n > 1 && (
        <div className="carousel-controls">
          <button type="button" onClick={() => go(-1)} aria-label="上一個">←</button>
          <div className="carousel-dots">
            {works.map((w, i) => (
              <button
                key={w.name}
                type="button"
                aria-label={`第 ${i + 1} 個：${w.title}`}
                aria-current={i === active}
                onClick={() => go(((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2))}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="下一個">→</button>
        </div>
      )}
    </div>
  );
}
