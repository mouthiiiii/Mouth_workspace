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

// 全域版面：左側 Sidebar + 右側頁面內容
export default async function RootLayout({ children }) {
  const { owner } = await getWorksData();

  return (
    <html lang="zh-Hant">
      <body>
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
