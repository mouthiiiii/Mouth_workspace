import Link from "next/link";
import { safeUrl } from "../lib/safeUrl.js";

export default function WorkCard({ work }) {
  const tags = [...work.tags];
  if (work.language && !tags.includes(work.language.name.toLowerCase())) {
    tags.push(work.language.name);
  }

  return (
    <li className="card">
      <Link className="card-link" href={`/works/${encodeURIComponent(work.name)}/`}>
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
      </Link>
    </li>
  );
}
