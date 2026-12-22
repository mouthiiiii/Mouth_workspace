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
