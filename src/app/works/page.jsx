import WorksList from "../../components/WorksList.jsx";
import { getWorksData } from "../../lib/works.js";

export const metadata = { title: "作品集" };

export default async function WorksPage() {
  const { owner, works, generatedAt } = await getWorksData();

  return (
    <>
      <header className="site-header">
        {owner?.avatar && <img className="avatar" src={owner.avatar} alt="" />}
        <div>
          <h1>作品集</h1>
          {owner?.bio && <p className="bio">{owner.bio}</p>}
        </div>
        {owner?.url && <a className="gh-link" href={owner.url}>GitHub</a>}
      </header>

      <WorksList works={works} />

      <footer className="site-footer">
        {generatedAt && <>最後更新：{new Date(generatedAt).toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}</>}
      </footer>
    </>
  );
}
