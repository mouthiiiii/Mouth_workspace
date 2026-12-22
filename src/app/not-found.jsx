import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page">
      <h1>找不到這個頁面</h1>
      <p className="bio"><Link href="/">回到首頁</Link></p>
    </section>
  );
}
