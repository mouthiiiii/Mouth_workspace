# Mouth_workspace

用 Next.js（React）製作的個人作品集，會自動收攏這個 GitHub 帳號下的作品，部署在 GitHub Pages。

## 怎麼把一個 repo 加進作品集

1. 打開那個 repo 的首頁，點右側 **About** 旁的齒輪。
2. 在 **Topics** 加上 `portfolio`。
3. 填好 **Description**（作品說明）。有線上 demo 的話，把網址填在 **Website**。
4. 其他 topic 會變成作品集的分類，例如 `design`、`game`、`web`。
5. 加上 `featured` topic 的作品會排在最前面，並標示「精選」。
6. 想換預覽圖：到 repo 的 **Settings → General → Social preview** 上傳圖片（建議 1280×640）。

## 嵌入試玩

點作品卡片會打開該作品的專屬頁面（網址像 `/works/作品名稱/`，可以直接分享，貼到社群時會顯示作品標題、描述和預覽圖），訪客能在頁面裡直接操作作品，下方會顯示該 repo 的 README。

- 試玩用的網址：優先使用 repo 的 **Website** 欄位；沒填的話，如果那個 repo 有開 GitHub Pages，就自動用它的 Pages 網址。
- 都沒有的話，作品頁只顯示封面和 README。
- 有些網站禁止被嵌入，畫面會一片空白。這時在那個 repo 加上 topic `no-embed`，作品頁就改成「在新分頁開啟」按鈕。

## 作品個別設定（works.config.json）

有些作品需要額外設定，例如固定畫面尺寸的 kiosk 作品。在 `works.config.json` 以 repo 名稱為 key 加入設定：

```json
{
  "BreezeOnline": { "width": 1080, "height": 1920 }
}
```

| 欄位 | 說明 |
| --- | --- |
| `width`、`height` | 作品的畫面尺寸（px），沒設定時預設 1920×1080。作品頁會用這個尺寸渲染，再等比例縮放到畫面裡，也可以切換「實際大小」 |
| `title`、`description` | 覆蓋 repo 的名稱與描述 |
| `demo` | 指定試玩網址 |
| `embed` | 設成 `false` 就不嵌入，改成「開啟作品」按鈕 |
| `hidden` | 設成 `true` 就暫時不顯示在作品集 |

改完 push，作品集就會重新部署並套用。

網站每天會自動更新一次。想馬上看到結果：到這個 repo 的 **Actions → 更新並部署作品集 → Run workflow**。

> repo 必須是公開的才會被收錄。

## 本機開發

```bash
npm install
npm run dev        # 開發伺服器 http://localhost:3000，會讀 public/data/works.json 的範例資料
npm run build      # 靜態匯出到 out/
npm run preview    # 在本機預覽 out/
```

想在本機抓真實資料：

```bash
GITHUB_TOKEN=你的token PORTFOLIO_OWNER=mouthiiiii npm run fetch-works
```

## 結構

網址和 `src/app/` 的資料夾一一對應（Next.js App Router），建置時每一頁都會產生成靜態 HTML。

| 檔案 | 用途 |
| --- | --- |
| `src/app/layout.jsx` | 全域版面：左側 Sidebar＋右側內容、網站標題 |
| `src/app/page.jsx` | 首頁 `/` |
| `src/app/works/page.jsx` | 作品集 `/works/` |
| `src/app/works/[name]/page.jsx` | 作品頁 `/works/作品名稱/`，每件作品各產生一頁 |
| `src/app/experience/page.jsx` | 經歷 `/experience/` |
| `src/app/skills/page.jsx` | 技術棧 `/skills/` |
| `src/components/Sidebar.jsx` | 左側選單，新增頁面時在 `NAV` 加一筆 |
| `src/components/WorksList.jsx` | 分類篩選與作品列表 |
| `src/components/WorkCard.jsx` | 單一作品卡片 |
| `src/components/WorkPage.jsx` | 作品頁內容：嵌入試玩、全螢幕、README |
| `src/components/Stage.jsx` | 嵌入作品的舞台，負責固定尺寸作品的等比例縮放 |
| `src/components/LegacyHashRedirect.jsx` | 把舊網址 `#/作品名稱` 轉到新網址 |
| `src/lib/works.js` | 建置時讀取作品資料 |
| `src/index.css` | 樣式（支援深色模式） |
| `works.config.json` | 每件作品的個別設定 |
| `public/data/works.json` | 作品資料，部署時由 Actions 自動產生，目前是範例 |
| `scripts/fetch-works.mjs` | 透過 GitHub API 抓取帶有 `portfolio` topic 的 repo |
| `next.config.mjs` | 靜態匯出設定（GitHub Pages 只能放靜態檔案） |
| `.github/workflows/deploy.yml` | 每天、每次 push、或手動觸發時重新抓取、建置並部署 |

新增一個頁面：在 `src/app/` 建資料夾和 `page.jsx`，再到 `Sidebar.jsx` 的 `NAV` 加一個按鈕。

## 第一次設定

到 **Settings → Pages**，把 **Source** 設為 **GitHub Actions**。
