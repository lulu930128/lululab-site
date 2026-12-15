import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="editorial-hero surface-paper" aria-labelledby="home-title">
      <div className="editorial-intro">
        <Link className="byline" href="/about">
          <Image src="/images/main/home-banner.jpg" width={42} height={42} alt="" />
          Lulu星 <span>個人作品與生活札記</span>
        </Link>
        <h1 id="home-title">把日常，<br />整理成值得延續的事物。</h1>
        <p>從寫程式、學語言，到騎車環島。<br />收藏我做過的工具，也記下沿途的風景。</p>
        <div className="editorial-actions">
          <Link className="platform-button platform-button-solid" href="/projects">瀏覽作品 <span aria-hidden="true">→</span></Link>
          <a className="platform-button" href="#categories">探索分類 <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <nav className="hero-index" aria-label="首頁段落">
        <a href="#demo">精選展示</a><a href="#quests">近期關注</a><a href="#lifestyle">生活收藏</a>
      </nav>
    </section>
  );
}
