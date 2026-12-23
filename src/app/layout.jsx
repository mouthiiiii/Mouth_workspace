import Sidebar from "../components/Sidebar.jsx";
import LegacyHashRedirect from "../components/LegacyHashRedirect.jsx";
import { getWorksData, ownerNameOf } from "../lib/works.js";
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
        <div className="layout">
          <Sidebar owner={owner} />
          <div className="layout-main">{children}</div>
        </div>
      </body>
    </html>
  );
}
