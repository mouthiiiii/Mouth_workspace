import { readFile } from "node:fs/promises";
import path from "node:path";

// 建置時讀取 public/data/works.json（由 GitHub Actions 的 fetch-works 產生）。
// 只在伺服器端（建置階段）使用，不會送到瀏覽器。
let cache;
export async function getWorksData() {
  cache ??= readFile(path.join(process.cwd(), "public/data/works.json"), "utf8").then(JSON.parse);
  return cache;
}

export async function getWork(name) {
  const { works } = await getWorksData();
  return works.find((w) => w.name === name);
}

export const ownerNameOf = (owner) => owner?.name || owner?.login || "Mouth";

// 最近更新（最後 push 時間）的前 n 個作品，不考慮 featured
export async function getRecentWorks(n = 3) {
  const { works } = await getWorksData();
  return [...works].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, n);
}

// 技術棧（由 fetch-works 產生 public/data/skills.json）；還沒產生時回傳空資料
let skillsCache;
export async function getSkillsData() {
  skillsCache ??= readFile(path.join(process.cwd(), "public/data/skills.json"), "utf8")
    .then(JSON.parse)
    .catch((e) => {
      if (e.code === "ENOENT") return { repoCount: 0, categories: [], techs: [] };
      throw e;
    });
  return skillsCache;
}
