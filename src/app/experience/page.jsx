import ExperienceCarousel from "../../components/ExperienceCarousel.jsx";
import { experiences } from "../../data/experience.js";
import { notFound } from "next/navigation";
import { SHOW_EXPERIENCE } from "../../lib/features.js";

export const metadata = { title: "經歷" };

export default function Experience() {
  if (!SHOW_EXPERIENCE) notFound(); // 線上版先隱藏，見 src/lib/features.js
  return (
    <section className="xp-page" aria-labelledby="xp-heading">
      <h1 id="xp-heading" className="visually-hidden">經歷</h1>
      <ExperienceCarousel items={experiences} />
    </section>
  );
}
