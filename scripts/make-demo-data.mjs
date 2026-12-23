// 產生本機開發用的假資料：9 件假作品（含封面圖）＋技術棧。
// 執行：npm run demo-data
// 部署時 Actions 會跑 fetch-works 覆蓋 works.json 與 skills.json，所以假資料不會出現在正式網站。

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { buildSkills, languageShares, loadCatalog } from "./skills.mjs";

const tint = { sky: "#a5d8ff", lavender: "#cdbdff", pink: "#ffc6e5", mint: "#b4f1e1" };
const L = {
  js: { name: "JavaScript", color: "#f1e05a" },
  ts: { name: "TypeScript", color: "#3178c6" },
  vue: { name: "Vue", color: "#41b883" },
  css: { name: "CSS", color: "#663399" },
  scss: { name: "SCSS", color: "#c6538c" },
  html: { name: "HTML", color: "#e34c26" },
  py: { name: "Python", color: "#3572A5" },
  docker: { name: "Dockerfile", color: "#384d54" },
};

// [名稱, 標題, 描述, 分類, 主要語言, 幾天前更新, 精選, 漸層色, 語言比例, 依賴]
const P = [
  ["nebula-dashboard", "Nebula Dashboard", "即時資料儀表板，WebSocket 推播、可拖拉排版的圖表元件。", ["dashboard", "web"], "ts", 1, true, ["sky", "lavender"],
    [["ts", 68], ["vue", 22], ["scss", 8], ["html", 2]], ["vue", "vite", "pinia", "vue-router", "echarts", "socket.io-client", "axios", "typescript", "sass", "eslint", "vitest"]],
  ["pixel-runner", "Pixel Runner", "像素風橫向跑酷小遊戲，支援鍵盤與觸控操作，排行榜存在瀏覽器。", ["game", "web"], "js", 2, false, ["pink", "lavender"],
    [["js", 85], ["html", 10], ["css", 5]], ["phaser", "vite", "eslint"]],
  ["kiosk-wayfinder", "Kiosk Wayfinder", "直立式導覽機台介面（1080×1920），樓層地圖與店家搜尋。", ["kiosk", "web"], "vue", 4, true, ["mint", "sky"],
    [["vue", 55], ["js", 35], ["scss", 10]], ["vue", "vite", "vue-router", "pinia", "axios", "leaflet", "gsap", "sass", "vue-i18n"]],
  ["habit-tracker", "Habit Tracker", "習慣養成 App 原型，連續天數、提醒與週報表。", ["mobile", "web"], "js", 6, false, ["lavender", "pink"],
    [["js", 80], ["css", 20]], ["react", "vite", "zustand", "chart.js", "react-chartjs-2", "dayjs", "vite-plugin-pwa"]],
  ["chat-ui-kit", "Chat UI Kit", "可重複使用的聊天介面元件庫：訊息泡泡、輸入框、檔案預覽。", ["design", "web"], "ts", 9, false, ["sky", "mint"],
    [["ts", 75], ["css", 25]], ["react", "typescript", "vite", "tailwindcss", "postcss", "framer-motion", "vitest", "@playwright/test", "prettier"]],
  ["weather-glass", "Weather Glass", "玻璃擬態風格的天氣卡片，依時段自動切換背景。", ["web"], "js", 13, false, ["sky", "pink"],
    [["js", 60], ["css", 30], ["html", 10]], ["vue", "vite", "axios", "dayjs", "@vueuse/core"]],
  ["design-tokens-lab", "Design Tokens Lab", "Figma 變數同步成 CSS token 的實驗專案，含色彩對比檢查。", ["design"], "css", 18, false, ["lavender", "mint"],
    [["css", 55], ["ts", 45]], ["typescript", "postcss", "vitest"]],
  ["ar-showroom", "AR Showroom", "WebXR 商品展示，手機掃描桌面即可擺放 3D 模型。", ["3d", "web"], "js", 25, false, ["pink", "sky"],
    [["js", 90], ["html", 10]], ["three", "vite", "gsap"]],
  ["markdown-notes", "Markdown Notes", "離線可用的 Markdown 筆記，支援標籤與全文搜尋。", ["web"], "vue", 33, false, ["mint", "lavender"],
    [["vue", 50], ["ts", 40], ["css", 10]], ["vue", "vite", "pinia", "typescript", "element-plus", "vite-plugin-pwa", "vitest"]],
];
// 沒放進作品集的公開 repo（技術棧仍會算進去，連結到 GitHub）
const OTHER = [
  ["api-playground", [["py", 80], ["docker", 20]], null],
  ["dotfiles", [["js", 100]], ["eslint", "prettier"]],
  ["vue-starter", [["vue", 60], ["ts", 40]], ["vue", "vite", "pinia", "vue-router", "typescript", "eslint", "prettier"]],
];

const base = new Date("2026-12-23T00:00:00Z");
const iso = (daysAgo) => new Date(base - daysAgo * 864e5).toISOString().replace(".000", "");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const languages = (mix) => mix.map(([k, pct]) => ({ ...L[k], size: pct * 1000 }));
const pkg = (deps) => (deps ? JSON.stringify({ dependencies: Object.fromEntries(deps.map((d) => [d, "*"])) }) : null);

mkdirSync("public/demo", { recursive: true });
const works = P.map(([name, title, desc, tags, lang, daysAgo, featured, [a, b]], i) => {
  writeFileSync(`public/demo/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" viewBox="0 0 1280 640">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d0c2b"/><stop offset="1" stop-color="#141624"/></linearGradient>
    <radialGradient id="g1" cx=".82" cy=".18" r=".6"><stop offset="0" stop-color="${tint[a]}" stop-opacity=".55"/><stop offset="1" stop-color="${tint[a]}" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx=".12" cy=".95" r=".55"><stop offset="0" stop-color="${tint[b]}" stop-opacity=".4"/><stop offset="1" stop-color="${tint[b]}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1280" height="640" fill="url(#bg)"/><rect width="1280" height="640" fill="url(#g1)"/><rect width="1280" height="640" fill="url(#g2)"/>
  <g fill="none" stroke="#ffffff" stroke-opacity=".08">${Array.from({ length: 11 }, (_, k) => `<line x1="${k * 128}" y1="0" x2="${k * 128}" y2="640"/>`).join("")}</g>
  <text x="96" y="300" font-family="system-ui, sans-serif" font-size="88" font-weight="700" fill="#f4f5f9">${esc(title)}</text>
  <text x="96" y="370" font-family="system-ui, sans-serif" font-size="32" fill="#a8adc0">${esc(tags.join(" · "))}</text>
  <text x="96" y="560" font-family="ui-monospace, monospace" font-size="24" fill="${tint[a]}">DEMO 0${i + 1}</text>
</svg>
`);
  return {
    name, title, description: desc,
    repo: "https://github.com/mouthiiiii",
    homepage: "", image: `/demo/${name}.svg`, customImage: true,
    language: { name: L[lang].name, color: L[lang].color }, stars: 0,
    createdAt: iso(daysAgo + 60), updatedAt: iso(daysAgo),
    archived: false, featured, tags, embed: false, demo: "",
    readme: `<h2>${esc(title)}</h2><p>這是本機開發用的假專案，部署時 Actions 會換成真實作品。</p><h3>功能</h3><ul><li>${esc(desc)}</li></ul>`,
  };
});
works.sort((x, y) => (y.featured - x.featured) || y.updatedAt.localeCompare(x.updatedAt));

const repos = [
  ...P.map(([name, , , , , , , , mix, deps]) => ({ name, url: "https://github.com/mouthiiiii", languages: languages(mix), packageJson: pkg(deps), hasWorkflows: true })),
  ...OTHER.map(([name, mix, deps]) => ({ name, url: "https://github.com/mouthiiiii", languages: languages(mix), packageJson: pkg(deps), hasWorkflows: false })),
];
const { skills, techByRepo } = await buildSkills(repos, works.map((w) => w.name), await loadCatalog(), {
  extra: [
    { id: "mqtt", note: "工作專案（IoT 裝置即時資料）" },
    { id: "element-ui", note: "工作專案" },
  ],
});
for (const w of works) {
  w.tech = techByRepo[w.name];
  w.languages = languageShares(repos.find((r) => r.name === w.name).languages);
}

const data = JSON.parse(readFileSync("public/data/works.json", "utf8"));
data.owner.bio = "範例資料：本機開發用的 9 個假專案，部署後會換成 GitHub 上的真實作品";
data.generatedAt = "2026-12-23T00:00:00.000Z";
data.works = works;
writeFileSync("public/data/works.json", JSON.stringify(data, null, 2) + "\n");
skills.generatedAt = data.generatedAt;
writeFileSync("public/data/skills.json", JSON.stringify(skills, null, 2) + "\n");
console.log(`假資料：${works.length} 件作品、${skills.techs.length} 項技術`);
