// 從 repo 的語言統計與 package.json 依賴整理出技術棧，供 fetch-works.mjs 與 make-demo-data.mjs 使用。
import { readFile } from "node:fs/promises";

// 語言佔 repo 程式碼的比例低於這個值就不算（避免設定檔、小腳本讓清單變雜）
const MIN_LANGUAGE_SHARE = 0.03;

export async function loadCatalog(path = "scripts/tech-catalog.json") {
  return JSON.parse(await readFile(path, "utf8"));
}

async function loadSkillsConfig(path = "skills.config.json") {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return {};
    throw new Error(`skills.config.json 格式錯誤：${e.message}`);
  }
}

function matcher(patterns = []) {
  return (dep) => patterns.some((p) => (p.endsWith("*") ? dep.startsWith(p.slice(0, -1)) : dep === p));
}

/**
 * 找出一個 repo 用到的技術 id。
 * repo: { languages: [{ name, color, size }], packageJson: string | null, hasWorkflows: boolean }
 */
export function detectTech(repo, catalog) {
  const found = new Map(); // id -> { color }
  const total = repo.languages.reduce((s, l) => s + l.size, 0) || 1;
  const langs = repo.languages.filter((l) => l.size / total >= MIN_LANGUAGE_SHARE);

  let deps = [];
  if (repo.packageJson) {
    try {
      const pkg = JSON.parse(repo.packageJson);
      deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies });
    } catch {
      // package.json 壞掉就略過依賴
    }
  }

  for (const t of catalog.techs) {
    const lang = t.language && langs.find((l) => l.name === t.language);
    if (lang) found.set(t.id, { color: lang.color });
    else if (t.match && deps.some(matcher(t.match))) found.set(t.id, {});
    else if (t.detect === "workflows" && repo.hasWorkflows) found.set(t.id, {});
  }

  // 清單裡沒有的 GitHub 語言也收進「語言」分類，顏色用 GitHub 的
  const extraLangs = langs
    .filter((l) => !catalog.techs.some((t) => t.language === l.name))
    .map((l) => ({ id: `lang:${l.name.toLowerCase()}`, name: l.name, color: l.color }));

  return { ids: [...found.keys()], colors: Object.fromEntries([...found].map(([k, v]) => [k, v.color])), extraLangs };
}

/**
 * repos: 所有公開、非 fork 的 repo（含 languages / packageJson / hasWorkflows / url / name）
 * workNames: 有放進作品集的 repo 名稱
 * config: 省略時讀 skills.config.json
 * 回傳 { skills, techByRepo }：skills 寫成 skills.json；techByRepo 用來在作品上標技術。
 */
export async function buildSkills(repos, workNames, catalog, config) {
  config ??= await loadSkillsConfig();
  const hidden = new Set(config.hidden || []);
  const inWorks = new Set(workNames.map((n) => n.toLowerCase()));
  const techs = new Map();
  const techByRepo = {};

  const ensure = (id, base) => {
    if (!techs.has(id)) techs.set(id, { id, name: base.name, category: base.category, color: base.color || null, works: [], repos: [], note: "" });
    return techs.get(id);
  };

  for (const r of repos) {
    const { ids, colors, extraLangs } = detectTech(r, catalog);
    const all = [
      ...ids.map((id) => ({ ...catalog.techs.find((t) => t.id === id), color: colors[id] })),
      ...extraLangs.map((l) => ({ ...l, category: "語言" })),
    ].filter((t) => !hidden.has(t.id));
    techByRepo[r.name] = all.map((t) => t.id);
    for (const t of all) {
      const entry = ensure(t.id, t);
      if (!entry.color && t.color) entry.color = t.color;
      if (inWorks.has(r.name.toLowerCase())) entry.works.push(r.name);
      else entry.repos.push({ name: r.name, url: r.url });
    }
  }

  // 手動補充：沒有公開作品，但實際用過的技術（例如工作上的專案）
  for (const x of config.extra || []) {
    const base = catalog.techs.find((t) => t.id === x.id) || { name: x.name || x.id, category: x.category || "開發工具" };
    if (hidden.has(x.id)) continue;
    ensure(x.id, base).note = x.note || "實務經驗";
  }

  const list = [...techs.values()]
    .map((t) => ({ ...t, count: t.works.length + t.repos.length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const categories = catalog.categories.filter((c) => list.some((t) => t.category === c));
  for (const t of list) if (!categories.includes(t.category)) categories.push(t.category);

  return {
    skills: { generatedAt: new Date().toISOString(), repoCount: repos.length, categories, techs: list },
    techByRepo,
  };
}

/**
 * 一個 repo 的程式語言比例（作品頁的語言長條用）。
 * 佔比低於 3% 的語言合併成「其他」，比例四捨五入到 0.1%。
 */
export function languageShares(languages) {
  const total = languages.reduce((s, l) => s + l.size, 0);
  if (!total) return [];
  const main = languages.filter((l) => l.size / total >= MIN_LANGUAGE_SHARE);
  const rest = total - main.reduce((s, l) => s + l.size, 0);
  const round = (n) => Math.round((n / total) * 1000) / 10;
  const out = main.map((l) => ({ name: l.name, color: l.color || null, share: round(l.size) }));
  if (rest > 0) out.push({ name: "其他", color: null, share: round(rest) });
  return out;
}
