import { safeUrl } from "./safeUrl.js";
import { workHref } from "./useHashRoute.js";

export default function WorkCard({ work }) {
  const tags = [...work.tags];
  if (work.language && !tags.includes(work.language.name.toLowerCase())) {
    tags.push(work.language.name);
  }

  return (
    <li className="card">
      <a className="card-link" href={workHref(work.name)}>
        <div className="card-media">
          <img src={safeUrl(work.image)} alt="" loading="lazy" />
          {work.demo && <span className="play-badge">▶ 可直接試用</span>}
        </div>
        <div className="card-body">
          <h2>
            {work.title}
            {work.featured && <span className="featured">★ 精選</span>}
          </h2>
          {work.description && <p>{work.description}</p>}
          {tags.length > 0 && (
            <div className="tags">
              {tags.map((t) => <span key={t}>{t}</span>)}
            </div>
          )}
        </div>
      </a>
    </li>
  );
}
