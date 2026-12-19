function safeUrl(u) {
  try {
    const x = new URL(u);
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch {
    return "";
  }
}

export default function WorkCard({ work }) {
  const demo = safeUrl(work.homepage);
  const tags = [...work.tags];
  if (work.language && !tags.includes(work.language.name.toLowerCase())) {
    tags.push(work.language.name);
  }

  return (
    <li className="card">
      <img src={safeUrl(work.image)} alt="" loading="lazy" />
      <div className="card-body">
        <h2>
          {work.title}
          {work.featured && <span className="featured">★ 精選</span>}
        </h2>
        {work.description && <p>{work.description}</p>}
        <div className="links">
          {demo && (
            <a href={demo} target="_blank" rel="noopener">線上預覽</a>
          )}
          <a href={safeUrl(work.repo)} target="_blank" rel="noopener">原始碼</a>
        </div>
        {tags.length > 0 && (
          <div className="tags">
            {tags.map((t) => <span key={t}>{t}</span>)}
          </div>
        )}
      </div>
    </li>
  );
}
