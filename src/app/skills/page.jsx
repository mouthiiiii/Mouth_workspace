import SkillMap from "../../components/SkillMap.jsx";
import { getSkillsData, getWorksData } from "../../lib/works.js";

export const metadata = { title: "技術棧" };

export default async function Skills() {
  const [skills, { works }] = await Promise.all([getSkillsData(), getWorksData()]);
  // 只傳技術地圖需要的欄位給瀏覽器
  const workInfo = Object.fromEntries(works.map((w) => [w.name, { title: w.title, image: w.image, description: w.description }]));
  const fromRepos = skills.techs.filter((t) => t.count > 0).length;

  return (
    <section className="page skills-page">
      <p className="eyebrow">Tech Stack</p>
      <h1>技術棧</h1>
      <p className="bio">
        {`從 ${skills.repoCount} 個公開 repo 的程式語言與套件自動整理出 ${fromRepos} 項技術，每天更新。泡泡越大代表用在越多專案，點一下可以看到用到它的作品。`}
      </p>
      <SkillMap skills={skills} works={workInfo} />
    </section>
  );
}
