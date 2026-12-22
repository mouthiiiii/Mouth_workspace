import { notFound } from "next/navigation";
import WorkPage from "../../../components/WorkPage.jsx";
import { getWork, getWorksData } from "../../../lib/works.js";
import { safeUrl } from "../../../lib/safeUrl.js";

// 建置時為每件作品各產生一個 HTML 頁面：/works/作品名稱/
export const dynamicParams = false;

export async function generateStaticParams() {
  const { works } = await getWorksData();
  // 靜態匯出至少要產生一頁；還沒有作品時放一個佔位頁（會顯示「找不到」）
  return works.length ? works.map((w) => ({ name: w.name })) : [{ name: "_" }];
}

// 分享連結時的標題、描述、預覽圖
export async function generateMetadata({ params }) {
  const work = await getWork(decodeURIComponent((await params).name));
  if (!work) return {};
  const image = safeUrl(work.image);
  return {
    title: work.title,
    description: work.description || undefined,
    openGraph: {
      title: work.title,
      description: work.description || undefined,
      images: image ? [image] : undefined,
    },
  };
}

export default async function WorkDetail({ params }) {
  const work = await getWork(decodeURIComponent((await params).name));
  if (!work) notFound();
  return <WorkPage work={work} />;
}
