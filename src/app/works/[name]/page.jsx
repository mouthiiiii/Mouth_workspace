import { notFound } from "next/navigation";
import WorkPage from "../../../components/WorkPage.jsx";
import { getSkillsData, getWork, getWorksData } from "../../../lib/works.js";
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
  const image = /^https?:/.test(work.image || "") ? safeUrl(work.image) : ""; // 分享預覽圖需要完整網址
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

  // 技術組成：把技術 id 換成名稱，依技術棧的分類順序分組
  const skills = await getSkillsData();
  const byId = Object.fromEntries(skills.techs.map((t) => [t.id, t]));
  const groups = skills.categories
    .map((category) => ({
      category,
      techs: (work.tech || []).filter((id) => byId[id]?.category === category).map((id) => ({ id, name: byId[id].name })),
    }))
    .filter((g) => g.techs.length > 0);

  return <WorkPage work={work} techGroups={groups} />;
}
