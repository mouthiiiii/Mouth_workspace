// 抓取帳號下所有帶有 `portfolio` topic 的公開 repo，輸出成 public/data/works.json。
// 同時從所有公開 repo 的語言統計與 package.json 整理出技術棧，輸出成 public/data/skills.json。
// 在 GitHub Actions 內執行時會自動使用 GITHUB_TOKEN 與 GITHUB_REPOSITORY_OWNER。
// 本機測試：GITHUB_TOKEN=xxx PORTFOLIO_OWNER=你的帳號 node scripts/fetch-works.mjs

import { writeFile, mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";
import { buildSkills, languageShares, loadCatalog } from "./skills.mjs";

const TOKEN = process.env.GITHUB_TOKEN;
const OWNER = process.env.PORTFOLIO_OWNER || process.env.GITHUB_REPOSITORY_OWNER;
const TOPIC = process.env.PORTFOLIO_TOPIC || "portfolio";
const OUT = process.env.PORTFOLIO_OUT || "public/data/works.json";
const SKILLS_OUT = process.env.SKILLS_OUT || "public/data/skills.json";
const FEATURED_TOPIC = "featured";
// 不當成分類顯示的 topic
const NO_EMBED_TOPIC = "no-embed"; // 網站不允許被嵌入時加這個 topic，作品頁就只顯示「開新分頁」
const HIDDEN_TOPICS = new Set([TOPIC, FEATURED_TOPIC, NO_EMBED_TOPIC]);

if (!TOKEN || !OWNER) {
  console.error("需要 GITHUB_TOKEN 與 PORTFOLIO_OWNER（或 GITHUB_REPOSITORY_OWNER）");
  process.exit(1);
}

const QUERY = `
query($login: String!, $after: String) {
  repositoryOwner(login: $login) {
    login
    avatarUrl
    ... on User { name bio }
    ... on Organization { name description }
    repositories(first: 100, after: $after, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: {field: PUSHED_AT, direction: DESC}) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        description
        url
        homepageUrl
        openGraphImageUrl
        usesCustomOpenGraphImage
        stargazerCount
        createdAt
        pushedAt
        isArchived
        isFork
        primaryLanguage { name color }
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } }
        packageJson: object(expression: "HEAD:package.json") { ... on Blob { text } }
        workflows: object(expression: "HEAD:.github/workflows") { ... on Tree { entries { name } } }
        root: object(expression: "HEAD:") { ... on Tree { entries { name oid type } } }
        repositoryTopics(first: 20) { nodes { topic { name } } }
      }
    }
  }
}`;

async function gql(variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data.repositoryOwner;
}

// 封面：作品 repo 根目錄的 cover.png（也可以是 jpg／webp），沒有就用 repo 的 Social preview。
// 網址帶檔案的版本碼，換圖後瀏覽器才不會繼續顯示舊圖。
const COVER_NAMES = ["cover.png", "cover.jpg", "cover.jpeg", "cover.webp"];
function coverUrl(login, repo) {
  const files = repo.root?.entries?.filter((e) => e.type === "blob") ?? [];
  const file = COVER_NAMES.map((n) => files.find((e) => e.name.toLowerCase() === n)).find(Boolean);
  return file
    ? `https://raw.githubusercontent.com/${login}/${repo.name}/HEAD/${file.name}?v=${file.oid.slice(0, 8)}`
    : "";
}

let after = null;
let owner = null;
const works = [];
const allRepos = []; // 技術棧用：所有公開、非 fork 的 repo
do {
  const data = await gql({ login: OWNER, after });
  owner ??= data;
  for (const r of data.repositories.nodes) {
    if (!r.isFork) {
      allRepos.push({
        name: r.name,
        url: r.url,
        languages: r.languages.edges.map((e) => ({ name: e.node.name, color: e.node.color, size: e.size })),
        packageJson: r.packageJson?.text ?? null,
        hasWorkflows: (r.workflows?.entries?.length ?? 0) > 0,
      });
    }
    const topics = r.repositoryTopics.nodes.map((n) => n.topic.name);
    if (!topics.includes(TOPIC)) continue;
    const cover = coverUrl(data.login, r);
    works.push({
      name: r.name,
      title: r.name.replace(/[-_]+/g, " "),
      description: r.description || "",
      repo: r.url,
      homepage: r.homepageUrl || "",
      image: cover || r.openGraphImageUrl,
      customImage: Boolean(cover) || r.usesCustomOpenGraphImage,
      language: r.primaryLanguage,
      stars: r.stargazerCount,
      createdAt: r.createdAt,
      updatedAt: r.pushedAt,
      archived: r.isArchived,
      featured: topics.includes(FEATURED_TOPIC),
      embed: !topics.includes(NO_EMBED_TOPIC),
      tags: topics.filter((t) => !HIDDEN_TOPICS.has(t)),
    });
  }
  after = data.repositories.pageInfo.hasNextPage ? data.repositories.pageInfo.endCursor : null;
} while (after);

// 補上每件作品的 demo 網址（Website 欄位優先，沒填就用該 repo 的 GitHub Pages）與 README
async function rest(path, accept = "application/vnd.github+json") {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Authorization: `bearer ${TOKEN}`, Accept: accept },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return accept.includes("html") ? res.text() : res.json();
}

function pagesUrl(login, name) {
  const host = `${login.toLowerCase()}.github.io`;
  return name.toLowerCase() === host ? `https://${host}/` : `https://${host}/${name}/`;
}

// README 裡的相對路徑（圖片、連結）改成指向 GitHub 的絕對網址
function absolutize(html, login, name) {
  const isRelative = (u) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(u);
  const clean = (u) => u.replace(/^\.?\//, "");
  return html
    .replace(/(<img[^>]*?\ssrc=")([^"]+)"/gi, (m, pre, u) =>
      isRelative(u) ? `${pre}https://raw.githubusercontent.com/${login}/${name}/HEAD/${clean(u)}"` : m)
    .replace(/(<a[^>]*?\shref=")([^"]+)"/gi, (m, pre, u) =>
      isRelative(u) ? `${pre}https://github.com/${login}/${name}/blob/HEAD/${clean(u)}"` : m);
}

for (const w of works) {
  const info = await rest(`/repos/${owner.login}/${w.name}`);
  w.demo = w.homepage || (info?.has_pages ? pagesUrl(owner.login, w.name) : "");
  const readme = await rest(`/repos/${owner.login}/${w.name}/readme`, "application/vnd.github.html");
  w.readme = readme ? absolutize(readme, owner.login, w.name) : "";
}

// 套用 works.config.json 的個別設定
let config = {};
try {
  config = JSON.parse(await readFile("works.config.json", "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") throw new Error(`works.config.json 格式錯誤：${e.message}`);
}
const configFor = (name) =>
  config[Object.keys(config).find((k) => k.toLowerCase() === name.toLowerCase())] || {};

for (const w of works) {
  const c = configFor(w.name);
  if (c.title) w.title = c.title;
  if (c.description) w.description = c.description;
  if (c.demo) w.demo = c.demo;
  if (c.embed === false) w.embed = false;
  w.hidden = c.hidden === true;
  w.size = c.width > 0 && c.height > 0 ? { width: c.width, height: c.height } : null;
}
works.splice(0, works.length, ...works.filter((w) => !w.hidden));

works.sort((a, b) => (b.featured - a.featured) || b.updatedAt.localeCompare(a.updatedAt));

// 技術棧
const { skills, techByRepo } = await buildSkills(allRepos, works.map((w) => w.name), await loadCatalog());
for (const w of works) {
  w.tech = techByRepo[w.name] || [];
  w.languages = languageShares(allRepos.find((r) => r.name === w.name)?.languages || []);
}

const out = {
  generatedAt: new Date().toISOString(),
  owner: {
    login: owner.login,
    name: owner.name || owner.login,
    bio: owner.bio || owner.description || "",
    avatar: owner.avatarUrl,
    url: `https://github.com/${owner.login}`,
  },
  works,
};

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(out, null, 2) + "\n");
console.log(`已輸出 ${works.length} 件作品到 ${OUT}`);

await mkdir(dirname(SKILLS_OUT), { recursive: true });
await writeFile(SKILLS_OUT, JSON.stringify(skills, null, 2) + "\n");
console.log(`已從 ${allRepos.length} 個 repo 整理出 ${skills.techs.length} 項技術到 ${SKILLS_OUT}`);
