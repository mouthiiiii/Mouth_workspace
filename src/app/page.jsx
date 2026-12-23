import RecentCarousel from "../components/RecentCarousel.jsx";
import { getRecentWorks } from "../lib/works.js";

export default async function Home() {
  const recent = await getRecentWorks(3);

  return (
    <div className="home">
      {/* 首頁背景：深色底＋淡淡的淺色漸層光暈，固定在視窗，捲動時不跟著移動 */}
      <div className="home-bg" aria-hidden="true" />

      <section className="page home-recent" aria-labelledby="recent-title">
        <p className="eyebrow">Latest</p>
        <h2 id="recent-title">近期更新</h2>
        <RecentCarousel works={recent} />
      </section>
    </div>
  );
}
