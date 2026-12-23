"use client";

import { useMemo, useRef, useState } from "react";
import { forceCollide, forceSimulation, forceX, forceY } from "d3-force";

// 估算文字寬度（px）：中日韓字約 1em，英數約 0.6em
function textWidth(text, size) {
  let w = 0;
  for (const ch of text) w += /[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(ch) ? 1 : ch === " " ? 0.3 : 0.6;
  return w * size;
}

// 依分類分群的泡泡圖：同分類的技術聚成一團，泡泡大小代表用在幾個 repo。
// 每顆泡泡至少大到放得下自己的名字，所以小技術也讀得到。
// 分兩步排版：先把每個分類各自排成一團，再把各團當成大圓排開，分類之間就不會混在一起。
const LABEL_BAND = 30; // 每團上方留給分類名稱的空間

function settle(nodes, forces, ticks = 300) {
  const sim = forceSimulation(nodes).stop();
  for (const [name, f] of Object.entries(forces)) sim.force(name, f);
  for (let i = 0; i < ticks; i++) sim.tick();
}

function layout(categories, techs) {
  const max = Math.max(1, ...techs.map((t) => t.count));

  // 第一步：每個分類各自排成一團（以 0,0 為中心）
  const clusters = categories.map((cat) => {
    const nodes = techs
      .filter((t) => t.category === cat)
      .map((t, i) => {
        const w = t.count ? Math.sqrt(t.count / max) : 0;
        const font = 13 + 5 * w;
        const r = Math.max(textWidth(t.name, font) / 2 + 12, 26 + 38 * w);
        const a = i * 2.399963; // 固定的起始位置（不用亂數），每次建置畫出來都一樣
        return { t, r, font, x: Math.cos(a) * 10 * i, y: Math.sin(a) * 10 * i };
      });
    settle(nodes, {
      x: forceX(0).strength(0.08),
      y: forceY(0).strength(0.08),
      collide: forceCollide((d) => d.r + 3).iterations(3),
    });
    // 重新置中，算出包住整團的半徑
    const cx = nodes.reduce((s, n) => s + n.x, 0) / nodes.length;
    const cy = nodes.reduce((s, n) => s + n.y, 0) / nodes.length;
    for (const n of nodes) { n.x -= cx; n.y -= cy; }
    const R = Math.max(...nodes.map((n) => Math.hypot(n.x, n.y) + n.r)) + LABEL_BAND;
    const weight = nodes.reduce((s, n) => s + n.t.count + 1, 0);
    return { name: cat, nodes, r: R, weight };
  });

  // 第二步：把各團當成大圓排開，越常用的分類越靠中間
  clusters.sort((a, b) => b.weight - a.weight);
  clusters.forEach((c, i) => {
    const a = i * 2.399963;
    c.x = Math.cos(a) * 40 * i;
    c.y = Math.sin(a) * 40 * i;
  });
  settle(clusters, {
    x: forceX(0).strength(0.03),
    y: forceY(0).strength(0.1), // 垂直方向拉緊一點，整體偏橫向，適合寬螢幕
    collide: forceCollide((d) => d.r + 10).iterations(4),
  }, 500);

  const nodes = clusters.flatMap((c) => c.nodes.map((n) => ({ ...n, x: n.x + c.x, y: n.y + c.y })));
  const groups = clusters.map((c) => ({ name: c.name, x: c.x, y: c.y, r: c.r }));

  const pad = 12;
  const minX = Math.min(...groups.map((g) => g.x - g.r)) - pad;
  const maxX = Math.max(...groups.map((g) => g.x + g.r)) + pad;
  const minY = Math.min(...groups.map((g) => g.y - g.r)) - pad;
  const maxY = Math.max(...groups.map((g) => g.y + g.r)) + pad;
  return { nodes, groups, box: [minX, minY, maxX - minX, maxY - minY] };
}

export default function SkillChart({ categories, techs, selected, onSelect }) {
  const wrap = useRef(null);
  const [tip, setTip] = useState(null); // { x, y, tech }
  const { nodes, groups, box } = useMemo(() => layout(categories, techs), [categories, techs]);

  function showTip(e, node) {
    const rect = wrap.current.getBoundingClientRect();
    const scale = rect.width / box[2];
    const x = e ? e.clientX - rect.left : (node.x - box[0]) * scale;
    const y = e ? e.clientY - rect.top : (node.y - node.r - box[1]) * scale;
    setTip({ x, y, tech: node.t });
  }

  return (
    <div className="skill-chart" ref={wrap} onPointerLeave={() => setTip(null)}>
      <svg viewBox={box.join(" ")} role="group" aria-label="技術棧泡泡圖">
        <defs>
          {/* 立體感：左上打亮的球體漸層 */}
          <radialGradient id="sc-ball" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="var(--tint-lavender)" stopOpacity=".9" />
            <stop offset="45%" stopColor="var(--primary-400)" />
            <stop offset="100%" stopColor="var(--primary-800)" />
          </radialGradient>
          <radialGradient id="sc-ball-hot" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="var(--tint-pink)" />
            <stop offset="45%" stopColor="var(--primary-300)" />
            <stop offset="100%" stopColor="var(--primary-600)" />
          </radialGradient>
        </defs>

        {groups.map((g) => (
          <circle key={g.name} className="sc-group" cx={g.x} cy={g.y} r={g.r} />
        ))}

        {nodes.map((d, i) => {
          const t = d.t;
          const cls = ["sc-tech", t.count ? "" : "is-extra", t.id === selected ? "is-selected" : "", selected && t.id !== selected ? "is-dim" : ""]
            .filter(Boolean).join(" ");
          return (
            <g
              key={t.id}
              className={cls}
              style={{ "--i": i, transformOrigin: `${d.x}px ${d.y}px` }}
              role="button"
              tabIndex={0}
              aria-pressed={t.id === selected}
              aria-label={`${t.name}，${t.count ? `用於 ${t.count} 個 repo` : "實務經驗"}`}
              onClick={() => onSelect(t.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(t.id); }
              }}
              onPointerMove={(e) => showTip(e, d)}
              onFocus={() => showTip(null, d)}
              onBlur={() => setTip(null)}
            >
              <circle className="sc-dot" cx={d.x} cy={d.y} r={d.r} fill={t.count ? (t.id === selected ? "url(#sc-ball-hot)" : "url(#sc-ball)") : "none"} />
              <text className="sc-label" x={d.x} y={d.y} dy="0.35em" textAnchor="middle" style={{ fontSize: d.font }}>
                {t.name}
              </text>
            </g>
          );
        })}

        {groups.map((g) => (
          <text key={g.name} className="sc-group-label" x={g.x} y={g.y - g.r + 20} textAnchor="middle">
            {g.name}
          </text>
        ))}
      </svg>

      {tip && (
        <div className="sc-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
          <strong>{tip.tech.count ? `${tip.tech.count} 個 repo` : "實務經驗"}</strong>
          <span>{tip.tech.name} · {tip.tech.category}</span>
        </div>
      )}
    </div>
  );
}
