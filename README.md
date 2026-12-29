# Mouth_workspace

用 Next.js（React）製作的個人作品集，會自動收攏這個 GitHub 帳號下的作品，部署在 GitHub Pages。

## 怎麼把一個 repo 加進作品集

1. 打開那個 repo 的首頁，點右側 **About** 旁的齒輪。
2. 在 **Topics** 加上 `portfolio`。
3. 填好 **Description**（作品說明）。有線上 demo 的話，把網址填在 **Website**。
4. 其他 topic 會變成作品集的分類，例如 `design`、`game`、`web`。
5. 加上 `featured` topic 的作品會排在最前面，並標示「精選」。
6. 封面：在作品 repo 的根目錄放一張 `cover.png`（也可以用 `cover.jpg`、`cover.webp`，建議 1280×640），作品集會自動抓來用。沒有放的話，會用 repo 的 **Settings → General → Social preview**。

## 嵌入試玩

點作品卡片會打開該作品的專屬頁面（網址像 `/works/作品名稱/`，可以直接分享，貼到社群時會顯示作品標題、描述和預覽圖），訪客能在頁面裡直接操作作品，下方會顯示該 repo 的 README。

- 試玩用的網址：優先使用 repo 的 **Website** 欄位；沒填的話，如果那個 repo 有開 GitHub Pages，就自動用它的 Pages 網址。
- 都沒有的話，作品頁只顯示封面和 README。
- 有些網站禁止被嵌入，畫面會一片空白。這時在那個 repo 加上 topic `no-embed`，作品頁就改成「在新分頁開啟」按鈕。

## 作品個別設定（works.config.json）

有些作品需要額外設定，例如固定畫面尺寸的 kiosk 作品。在 `works.config.json` 以 repo 名稱為 key 加入設定：

```json
{
  "mall-guide-kiosk": { "width": 1080, "height": 1920 }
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

## 技術棧地圖（/skills/）

部署時 Actions 會讀取這個帳號**所有公開、非 fork 的 repo**，從兩個地方整理出用過的技術，輸出成 `public/data/skills.json`：

- GitHub 統計的程式語言（佔該 repo 3% 以上才算）
- `package.json` 的依賴，對照 `scripts/tech-catalog.json` 轉成技術名稱和分類；不在清單裡的套件會被忽略

有放進作品集的 repo 會連到作品頁，其他 repo 連到 GitHub。泡泡大小代表用在幾個 repo，不代表熟練度。

| 想做的事 | 改哪裡 |
| --- | --- |
| 多收錄一個套件 / 改分類 | `scripts/tech-catalog.json` 加一筆（`match` 填套件名稱） |
| 補上沒有公開作品的技術（例如工作上用的） | `skills.config.json` 的 `extra`，例如 `{ "id": "mqtt", "note": "工作專案" }` |
| 隱藏某項技術 | `skills.config.json` 的 `hidden` 加上 id |

## 網站分析（Umami）

使用 [Umami Cloud](https://umami.is)，不用 cookie、不需要同意視窗。Website ID 和允許的網域寫在 `src/lib/analytics.js`，只有正式網址會送資料，本機開發不會算進去。

自動記錄每次換頁（看了哪些作品頁），另外記錄這些自訂事件：

| 事件 | 時機 | 附帶資料 |
| --- | --- | --- |
| `作品-全螢幕`、`作品-新分頁開啟`、`作品-看原始碼`、`作品-開啟` | 作品頁的按鈕 | `work` |
| `作品-實際大小` | 試玩畫面切到實際大小 | `url` |
| `作品-點技術標籤` | 作品頁的技術組成標籤 | `work`、`tech` |
| `首頁-輪播點作品` | 首頁輪播點進作品 | `work` |
| `技術棧-點技術`、`技術棧-點作品` | 技術棧頁 | `tech`、`view`、`work` |

想知道哪家公司看過：投履歷時在網址加上 `?utm_source=公司名稱`，Umami 會記下網址參數。

排除自己的瀏覽：用你自己的瀏覽器打開一次 `https://mouthiiiii.github.io/Mouth_workspace/?notrack=1`，之後這個瀏覽器的瀏覽都不會算進統計，左下角會出現「不計入統計」。要恢復就打開 `?notrack=0`。設定存在該瀏覽器裡，換電腦、換瀏覽器、手機或無痕視窗都要各開一次。

## 本機開發

```bash
npm install
npm run dev        # 開發伺服器 http://localhost:3000，會讀 public/data/works.json 的範例資料
npm run build      # 靜態匯出到 out/
npm run preview    # 在本機預覽 out/
npm run demo-data  # 重新產生假資料（9 件作品＋技術棧），只影響本機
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
| `src/components/SkillMap.jsx` | 技術棧地圖：分類泡泡、點選列出作品 |
| `src/components/RecentCarousel.jsx` | 首頁「最近更新的作品」3D 輪播 |
| `src/styles/tokens.css` | 設計 token（色票與語意色） |
| `src/components/Sidebar.jsx` | 左側選單，新增頁面時在 `NAV` 加一筆 |
| `src/components/WorksList.jsx` | 分類篩選與作品列表 |
| `src/components/WorkCard.jsx` | 單一作品卡片 |
| `src/components/WorkPage.jsx` | 作品頁內容：嵌入試玩、全螢幕、README |
| `src/components/Stage.jsx` | 嵌入作品的舞台，負責固定尺寸作品的等比例縮放 |
| `src/components/LegacyHashRedirect.jsx` | 把舊網址 `#/作品名稱` 轉到新網址 |
| `src/lib/works.js` | 建置時讀取作品資料 |
| `src/index.css` | 樣式（支援深色模式） |
| `works.config.json` | 每件作品的個別設定 |
| `public/data/works.json` | 作品資料，部署時由 Actions 自動產生，目前是假資料 |
| `scripts/fetch-works.mjs` | 透過 GitHub API 抓取帶有 `portfolio` topic 的 repo，並整理技術棧 |
| `scripts/skills.mjs`、`scripts/tech-catalog.json` | 技術棧的判斷邏輯與技術清單 |
| `scripts/make-demo-data.mjs` | 產生本機用的假資料 |
| `skills.config.json` | 技術棧的手動補充與隱藏 |
| `public/data/skills.json` | 技術棧資料，部署時自動產生，目前是假資料 |
| `next.config.mjs` | 靜態匯出設定（GitHub Pages 只能放靜態檔案） |
| `.github/workflows/deploy.yml` | 每天、每次 push、或手動觸發時重新抓取、建置並部署 |

新增一個頁面：在 `src/app/` 建資料夾和 `page.jsx`，再到 `Sidebar.jsx` 的 `NAV` 加一個按鈕。

## 第一次設定

到 **Settings → Pages**，把 **Source** 設為 **GitHub Actions**。
