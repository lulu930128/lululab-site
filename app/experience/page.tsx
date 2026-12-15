"use client";
import { useState } from "react";

import ExperienceNav from "./components/ExperienceNav";
import ExperienceCard from "./components/ExperienceCard";
import ExperienceModal from "./components/ExperienceModal";
import { travelData, galgameData, generalGameData, ExperienceItem } from "./data";

export default function ExperiencePage() {
  const [selectedItem, setSelectedItem] = useState<ExperienceItem | null>(null);

  // --- 🌸 新增：Galgame 分類過濾狀態 ---
  const [galgameFilter, setGalgameFilter] = useState("全部");

  // 中文標籤與 data.ts 英文 Tags 的映射表
  const filterMapping: Record<string, string> = {
    "全部": "All",
    "催淚向": "Sad",
    "廢萌": "Moe",
    "大推作": "Masterpiece"
  };

  // 根據目前選擇的標籤過濾資料
  const filteredGalgame = galgameData.filter(item => {
    const activeTag = filterMapping[galgameFilter];
    if (activeTag === "All") return true;
    // 👇 這裡加上 ? 防止報錯黑屏
    return item.tags?.includes(activeTag);
  });

  return (
    <>
      <main className="platform-frame">
        <ExperienceNav />
        <header className="surface-paper editorial-list mb-12">
          <p className="platform-kicker">旅遊與遊戲</p>
          <h1 className="reading-title">足跡與娛樂</h1>
          <p className="reading-copy">出去玩的足跡，以及宅在家的娛樂。旅途相片和遊記各自成篇，點開遊戲卡片就能閱讀短評。</p>
          <nav className="editorial-actions" aria-label="紀錄分類">
            <a className="platform-button" href="#travel">旅遊</a>
            <a className="platform-button" href="#galgame">Galgame</a>
            <a className="platform-button" href="#game">一般遊戲</a>
          </nav>
        </header>
        <div>
          <div className="space-y-16">

            {/* 1. TRAVEL 旅遊區塊 */}
            <section id="travel" className="scroll-mt-12">
              <div className="mb-8 flex items-center gap-4">

                <div>
                  <h2 className="section-title mb-0">Travel</h2>
                  <p className="mt-1 text-sm font-medium text-neutral-500">長篇遊記與相片集</p>
                </div>
              </div>

              <div className="flex flex-col gap-8">
                {travelData.map((item) => (
                  <ExperienceCard key={item.id} item={item} type="horizontal" />
                ))}
              </div>
            </section>

            {/* 2. GALGAME 區塊 (包含新的分類按鈕) */}
            <section id="galgame" className="scroll-mt-12">
              <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-center gap-4">

                  <div>
                    <h2 className="section-title mb-0">Galgame</h2>
                    <p className="mt-1 text-sm font-medium text-neutral-500">作品短評與紀錄</p>
                  </div>
                </div>

                {/* 🌸 分類按鈕 (毛玻璃膠囊風格) */}
                <div className="filter-row">
                  {["全部", "催淚向", "廢萌", "大推作"].map(f => (
                    <button
                      key={f}
                      onClick={() => setGalgameFilter(f)}
                      aria-pressed={galgameFilter === f}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* 渲染過濾後的資料 */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredGalgame.map((item) => (
                  <ExperienceCard key={item.id} item={item} type="grid" onClick={setSelectedItem} />
                ))}

                {/* 當沒有符合該分類的遊戲時的提示 */}
                {filteredGalgame.length === 0 && (
                  <div className="col-span-2 py-12 text-center rounded-[2.5rem] border border-dashed border-neutral-200 bg-white/30">
                    <p className="text-sm font-medium text-neutral-400">目前此分類還沒有收錄作品哦！</p>
                  </div>
                )}
              </div>
            </section>

            {/* 3. GAME 區塊 */}
            <section id="game" className="scroll-mt-12">
              <div className="mb-8 flex items-center gap-4">

                <div>
                  <h2 className="section-title mb-0">Game</h2>
                  <p className="mt-1 text-sm font-medium text-neutral-500">一般遊戲與白金紀錄</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {generalGameData.map((item) => (
                  <ExperienceCard key={item.id} item={item} type="grid" onClick={setSelectedItem} />
                ))}
              </div>
            </section>

          </div>

          {/* Footer (頁尾區塊) */}
          <footer className="mt-12 border-t border-neutral-100/60 pb-6 pt-8 text-center text-xs text-neutral-400">
            <p>© {new Date().getFullYear()} Lulu星. All rights reserved.</p>
          </footer>

        </div>
      </main>

      {/* 彈出視窗組件 */}
      <ExperienceModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </>
  );
}
