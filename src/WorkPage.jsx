import { useEffect, useRef } from "react";
import { safeUrl } from "./safeUrl.js";

export default function WorkPage({ work, ownerName }) {
  const frame = useRef(null);
  const demo = safeUrl(work.demo);
  const repo = safeUrl(work.repo);

  useEffect(() => {
    document.title = `${work.title} · ${ownerName}`;
  }, [work, ownerName]);

  function fullscreen() {
    frame.current?.requestFullscreen?.();
  }

  return (
    <article className="work-page">
      <a className="back" href="#/">← 回到所有作品</a>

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
        <div className="stage">
          <iframe
            ref={frame}
            src={demo}
            title={work.title}
            allow="fullscreen; autoplay; camera; microphone; clipboard-write; gamepad; accelerometer; gyroscope"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads"
          />
        </div>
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

      {work.readme && (
        <section className="readme" dangerouslySetInnerHTML={{ __html: work.readme }} />
      )}
    </article>
  );
}
