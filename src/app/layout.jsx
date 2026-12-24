import Script from "next/script";
import Sidebar from "../components/Sidebar.jsx";
import LegacyHashRedirect from "../components/LegacyHashRedirect.jsx";
import { getWorksData, ownerNameOf } from "../lib/works.js";
import { UMAMI_DOMAINS, UMAMI_WEBSITE_ID } from "../lib/analytics.js";
import "../styles/tokens.css";
import "../index.css";

export async function generateMetadata() {
  const { owner } = await getWorksData();
  const name = ownerNameOf(owner);
  return {
    title: { default: `${name} · 作品集`, template: `%s · ${name}` },
    description: owner?.bio || `${name} 的作品集`,
  };
}

const OPT_OUT_SCRIPT = `try{var u=new URL(location.href),v=u.searchParams.get("notrack");
if(v!==null){v==="0"?localStorage.removeItem("umami.disabled"):localStorage.setItem("umami.disabled","1");
u.searchParams.delete("notrack");history.replaceState(history.state,"",u.pathname+u.search+u.hash);}
if(localStorage.getItem("umami.disabled"))document.documentElement.dataset.notrack="";}catch(e){}`;

// 全域版面：左側 Sidebar + 右側頁面內容
export default async function RootLayout({ children }) {
  const { owner } = await getWorksData();

  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <body>
        {/* 排除自己：網址加 ?notrack=1 開啟、?notrack=0 關閉，存在這台瀏覽器（Umami 官方的 umami.disabled） */}
        <script dangerouslySetInnerHTML={{ __html: OPT_OUT_SCRIPT }} />
        <LegacyHashRedirect />
        {/* 網站分析：自動記錄每次換頁；data-domains 讓本機開發不送資料 */}
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id={UMAMI_WEBSITE_ID}
          data-domains={UMAMI_DOMAINS}
          strategy="afterInteractive"
        />
        <div className="layout">
          <Sidebar owner={owner} />
          <div className="layout-main">{children}</div>
        </div>
      </body>
    </html>
  );
}
