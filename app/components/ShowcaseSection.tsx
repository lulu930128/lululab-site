"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function ShowcaseSection() {
  const [play, setPlay] = useState(false);
  return (
    <section id="demo">
      <h2>精選展示</h2>
      <div className="editorial-notes">
        <article className="surface-porcelain editorial-entry">
          <div className="showcase-media">
            {play ? (
              <iframe className="h-full w-full" src="https://www.youtube.com/embed/5yCGeQQ-fpo?autoplay=1" title="AI 桌寵互動展示" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            ) : (
              <button onClick={() => setPlay(true)} aria-label="播放 AI 桌寵互動展示">
                <Image src="/images/Projects/deskpet-example.png" alt="" fill sizes="(max-width: 800px) 92vw, 580px" />
                <span className="platform-button">▶ 播放影片</span>
              </button>
            )}
          </div>
          <h3><Link href="/projects/ai-deskpet">AI 桌寵互動展示 ↗</Link></h3>
          <p>用語言模型、語音合成與角色動畫，讓桌寵參與日常對話。</p>
          <a className="video-link" href="https://www.youtube.com/watch?v=5yCGeQQ-fpo" target="_blank" rel="noreferrer">在 YouTube 觀看 ↗</a>
        </article>
        <Link href="/projects/omi" className="platform-card surface-porcelain editorial-entry">
          <div className="showcase-media">
            <Image src="/images/Projects/omi/professional-chart.png" alt="OMI 研究圖表" fill sizes="(max-width: 800px) 92vw, 580px" />
          </div>
          <h3>Open Market Intelligence <span aria-hidden="true">↗</span></h3>
          <p>從市場雷達到個股研究，看看圖表背後的資料來源與判斷依據。</p>
        </Link>
      </div>
    </section>
  );
}
