// GitHub Pages 只能放靜態檔案，所以用 Next.js 的靜態匯出（next build → out/）。
// 部署時 Actions 會把 PAGES_BASE_PATH 設成 /Mouth_workspace；本機開發是空字串，直接用 http://localhost:3000/。
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: process.env.PAGES_BASE_PATH || "",
  trailingSlash: true, // 產生 works/GameBox/index.html，GitHub Pages 才找得到
  images: { unoptimized: true },
};

export default nextConfig;
