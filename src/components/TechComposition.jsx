"use client";

import Link from "next/link";
import { track } from "../lib/analytics.js";

// 作品頁的「技術組成」：上面是程式語言比例長條，下面是依分類排好的技術標籤（連到技術棧頁）。
export default function TechComposition({ work, languages, groups }) {
  if (languages.length === 0 && groups.length === 0) return null;

  return (
    <section className="tech-comp" aria-labelledby="tech-comp-title">
      <h2 id="tech-comp-title">技術組成</h2>

      {languages.length > 0 && (
        <div className="lang">
          <div className="lang-bar" role="img" aria-label={`程式語言比例：${languages.map((l) => `${l.name} ${l.share}%`).join("、")}`}>
            {languages.map((l) => (
              <span
                key={l.name}
                className="lang-seg"
                style={{ flexGrow: l.share, "--c": l.color || "var(--neutral-500)" }}
                data-tip={`${l.share}% · ${l.name}`}
              />
            ))}
          </div>
          {/* 圖例同時列出數字，不靠顏色也讀得懂 */}
          <ul className="lang-legend">
            {languages.map((l) => (
              <li key={l.name}>
                <span className="lang-key" style={{ "--c": l.color || "var(--neutral-500)" }} aria-hidden="true" />
                <span className="lang-name">{l.name}</span>
                <span className="lang-share">{l.share}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {groups.length > 0 && (
        <dl className="tech-groups">
          {groups.map((g) => (
            <div key={g.category} className="tech-group">
              <dt>{g.category}</dt>
              <dd>
                {g.techs.map((t) => (
                  <Link
                    key={t.id}
                    href={`/skills/?tech=${encodeURIComponent(t.id)}`}
                    className="tech-chip"
                    onClick={() => track("作品-點技術標籤", { work, tech: t.id })}
                  >
                    {t.name}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
