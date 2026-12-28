"use client";
import Image from "next/image";
import Link from "next/link";
import { ExperienceItem } from "../data";

interface CardProps {
  item: ExperienceItem;
  type: "horizontal" | "grid";
  onClick?: (item: ExperienceItem) => void;
}

export default function ExperienceCard({ item, type, onClick }: CardProps) {
  // 統一膠囊樣式：對應 Projects 的技術膠囊
  const capsuleStyle = "px-3 py-1 rounded-full bg-[var(--wash)] border border-[var(--jade)]/10 text-[12px] font-medium text-[var(--jade)] uppercase tracking-tighter";

  if (type === "horizontal") {
    return (
      <article className="group flex flex-col overflow-hidden surface-porcelain shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:flex-row md:min-h-[340px] ">
        <div className="relative h-64 w-full shrink-0 overflow-hidden md:h-auto md:w-[45%]">
          <Image fill sizes="(max-width: 768px) 92vw, 560px" src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/5" />
        </div>
        <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
          <div>
            <p className="font-mono text-[12px] font-normal uppercase tracking-normal text-neutral-400">{item.date}</p>
            <h3 className="mt-2 text-2xl font-medium text-neutral-900">{item.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-neutral-500 font-medium line-clamp-3">{item.description}</p>

            {/* 統一風格後的旅遊標籤 */}
            <div className="mt-6 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span key={tag} className={capsuleStyle}># {tag}</span>
              ))}
            </div>
          </div>
          {item.link && (
            <Link href={item.link} className="mt-8 inline-flex items-center gap-2 self-start rounded-full bg-neutral-900 px-7 py-3 text-xs font-medium text-white transition hover:bg-neutral-800">
              閱讀遊記 <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden surface-porcelain p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl  sm:p-6">
      <div className="relative mb-4 h-52 w-full overflow-hidden rounded-lg bg-neutral-100">
        <Image fill sizes="(max-width: 768px) 92vw, 560px" src={item.image} alt={item.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
      </div>

      <div className="flex flex-1 flex-col px-1">
        {/* 🚀 最佳化空間分配：把開發商與評分/時數放在同一行！ */}
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-medium uppercase tracking-[0.2em] text-[var(--jade)] truncate pr-2">
            {item.developer}
          </p>
          <div className="flex shrink-0 gap-1.5">
            <span className="rounded-md bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-500 border border-neutral-100 uppercase">⭐ {item.score}</span>
            <span className="rounded-md bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-500 border border-neutral-100 uppercase">⏱️ {item.playtime}</span>
          </div>
        </div>

        {/* 遊戲標題緊跟在下方 */}
        <h3 className="mt-2 text-xl font-medium text-neutral-900 line-clamp-1 group-hover:text-[var(--jade)] transition-colors">
          {item.title}
        </h3>
      </div>

      {/* 按鈕間距縮小，讓整體更緊湊 */}
      <button
        onClick={() => onClick?.(item)}
        className="mt-5 w-full rounded-lg border border-neutral-100 bg-white py-3 text-sm font-medium text-neutral-700 transition hover:bg-[var(--wash)] hover:text-[var(--jade)] hover:border-[var(--jade)]/20 uppercase tracking-widest shadow-sm"
      >
        閱讀短評
      </button>
    </article>
  );
}
