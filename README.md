# Mouth_workspace

用 React + Vite 製作的個人作品集，會自動收攏這個 GitHub 帳號下的作品，部署在 GitHub Pages。

## 怎麼把一個 repo 加進作品集

1. 打開那個 repo 的首頁，點右側 **About** 旁的齒輪。
2. 在 **Topics** 加上 `portfolio`。
3. 填好 **Description**（作品說明）。有線上 demo 的話，把網址填在 **Website**。
4. 其他 topic 會變成作品集的分類，例如 `design`、`game`、`web`。
5. 加上 `featured` topic 的作品會排在最前面，並標示「精選」。
6. 想換預覽圖：到 repo 的 **Settings → General → Social preview** 上傳圖片（建議 1280×640）。

網站每天會自動更新一次。想馬上看到結果：到這個 repo 的 **Actions → 更新並部署作品集 → Run workflow**。

> repo 必須是公開的才會被收錄。

## 本機開發

```bash
npm install
npm run dev        # 開發伺服器，會讀 public/data/works.json 的範例資料
npm run build      # 建置到 dist/
```

想在本機抓真實資料：

```bash
GITHUB_TOKEN=你的token PORTFOLIO_OWNER=mouthiiiii npm run fetch-works
```

## 結構

| 檔案 | 用途 |
| --- | --- |
| `src/App.jsx` | 頁面主體：標題、分類篩選、作品列表 |
| `src/WorkCard.jsx` | 單一作品卡片 |
| `src/useWorks.js` | 讀取作品資料 |
| `src/index.css` | 樣式（支援深色模式） |
| `public/data/works.json` | 作品資料，部署時由 Actions 自動產生，目前是範例 |
| `scripts/fetch-works.mjs` | 透過 GitHub API 抓取帶有 `portfolio` topic 的 repo |
| `.github/workflows/deploy.yml` | 每天、每次 push、或手動觸發時重新抓取、建置並部署 |

## 第一次設定

到 **Settings → Pages**，把 **Source** 設為 **GitHub Actions**。
