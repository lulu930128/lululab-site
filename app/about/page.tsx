import { portraitAlt } from "../edition";
import Image from "next/image";
import ProfileCard from "../components/ProfileCard";

export default function AboutPage() {
  return (
    <main className="platform-frame editorial">
      <section className="surface-paper about-intro">
        <Image src="/images/main/home-banner.jpg" alt={portraitAlt} width={380} height={380} preload />
        <div>
          <p className="platform-kicker">關於我</p>
          <h1 className="reading-title">你好，我是 Lulu星。</h1>
          <p className="reading-copy">我是一名設備工程師，平常用 Python、資料庫和自動化腳本，將零散的設備資料整理成方便查閱的紀錄。工作之外，我也在研究怎麼讓語言模型、語音和桌面角色一起運作。</p>
          <p className="reading-copy">休息時喜歡騎車、調酒、泡咖啡，也會剪輯、修圖和調音。這個網站讓我把生活裡的興趣，和一路做出來的工具放在一起。</p>
        </div>
      </section>
      <div className="editorial-notes">
        <section className="editorial-list surface-paper">
          <h2>喜歡的一句話</h2>
          <blockquote lang="ja" className="reading-copy text-xl">いつもきみの隣に、<br />幸せな魔法がありますように。</blockquote>
        </section>
        <ProfileCard />
      </div>
    </main>
  );
}
