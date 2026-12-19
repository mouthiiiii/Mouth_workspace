// 抓取帳號下所有帶有 `portfolio` topic 的公開 repo，輸出成 public/data/works.json。
// 在 GitHub Actions 內執行時會自動使用 GITHUB_TOKEN 與 GITHUB_REPOSITORY_OWNER。
// 本機測試：GITHUB_TOKEN=xxx PORTFOLIO_OWNER=你的帳號 node scripts/fetch-works.mjs

import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const TOKEN = process.env.GITHUB_TOKEN;
const OWNER = process.env.PORTFOLIO_OWNER || process.env.GITHUB_REPOSITORY_OWNER;
const TOPIC = process.env.PORTFOLIO_TOPIC || "portfolio";
const OUT = process.env.PORTFOLIO_OUT || "public/data/works.json";
const FEATURED_TOPIC = "featured";
// 不當成分類顯示的 topic
const HIDDEN_TOPICS = new Set([TOPIC, FEATURED_TOPIC]);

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
        primaryLanguage { name color }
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

let after = null;
let owner = null;
const works = [];
do {
  const data = await gql({ login: OWNER, after });
  owner ??= data;
  for (const r of data.repositories.nodes) {
    const topics = r.repositoryTopics.nodes.map((n) => n.topic.name);
    if (!topics.includes(TOPIC)) continue;
    works.push({
      name: r.name,
      title: r.name.replace(/[-_]+/g, " "),
      description: r.description || "",
      repo: r.url,
      homepage: r.homepageUrl || "",
      image: r.openGraphImageUrl,
      customImage: r.usesCustomOpenGraphImage,
      language: r.primaryLanguage,
      stars: r.stargazerCount,
      createdAt: r.createdAt,
      updatedAt: r.pushedAt,
      archived: r.isArchived,
      featured: topics.includes(FEATURED_TOPIC),
      tags: topics.filter((t) => !HIDDEN_TOPICS.has(t)),
    });
  }
  after = data.repositories.pageInfo.hasNextPage ? data.repositories.pageInfo.endCursor : null;
} while (after);

works.sort((a, b) => (b.featured - a.featured) || b.updatedAt.localeCompare(a.updatedAt));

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
