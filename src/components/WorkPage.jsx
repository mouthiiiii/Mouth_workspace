"use client";

import { useRef } from "react";
import Link from "next/link";
import { safeUrl } from "../lib/safeUrl.js";
import Stage from "./Stage.jsx";
import TechComposition from "./TechComposition.jsx";

export default function WorkPage({ work, techGroups = [] }) {
  const frame = useRef(null);
  const demo = safeUrl(work.demo);
  const repo = safeUrl(work.repo);

  function fullscreen() {
    frame.current?.fullscreen();
  }

  return (
    <article className="work-page">
      <Link className="back" href="/works/">← 回到所有作品</Link>

      <header className="work-header">
        <div>
          <h1>{work.title}</h1>
          {work.description && <p className="bio">{work.description}</p>}
          {work.tags.length > 0 && (
            <div className="tags">
              {work.tags.map((t) => <span key={t}>{t}</span>)}
            </div>
          )}
        </div>
        <div className="actions">
          {demo && work.embed && (
            <button type="button" onClick={fullscreen}>⛶ 全螢幕</button>
          )}
          {demo && <a href={demo} target="_blank" rel="noopener">在新分頁開啟 ↗</a>}
          {repo && <a href={repo} target="_blank" rel="noopener">原始碼</a>}
        </div>
      </header>

      {demo && work.embed ? (
        <Stage ref={frame} src={demo} title={work.title} size={work.size} />
      ) : demo ? (
        <div className="stage stage-empty">
          <img src={safeUrl(work.image)} alt="" />
          <a className="big-button" href={demo} target="_blank" rel="noopener">▶ 開啟作品</a>
        </div>
      ) : (
        <div className="stage stage-empty">
          <img src={safeUrl(work.image)} alt="" />
          <p>這件作品還沒有可以線上試玩的版本。</p>
        </div>
      )}

      <TechComposition languages={work.languages || []} groups={techGroups} />

      {work.readme && (
        <section className="readme" dangerouslySetInnerHTML={{ __html: work.readme }} />
      )}
    </article>
  );
}
