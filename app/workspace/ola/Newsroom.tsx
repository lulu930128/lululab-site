import Image from "next/image";
import { useState } from "react";
import { useRoute } from "./client";
import { useReadingEdition } from "./reader";
import { Tabs, status, time } from "./common";
import { lenses, safeLink, type Article, type Desk, type EditionRelease, type Headline, type Newsroom as Edition, type Report } from "./contracts";
import { deskNames, editionHealth, filterEdition, releaseLabel, releaseRoute, releaseTime, releaseValue, shortTime } from "./edition";
import { NewsHorizon } from "./NewsHorizon";
import css from "./newsroom.module.css";

export const editionLenses = { edition: "精選", ...lenses };
const desks: Desk[] = ["technology", "finance", "world"];
const sections = {
  technology: { title: "科技產業", domain: "technology", more: "科技領域" },
  finance: { title: "市場動態", domain: "finance", more: "金融領域" },
  world: { title: "國際情勢", domain: "politics", more: "全球政治" },
};
const marks = {
  technology: "M5 5H19V19H5ZM9 9H15V15H9ZM2 9h3M2 15h3M19 9h3M19 15h3M9 2v3M15 2v3M9 19v3M15 19v3",
  finance: "M3 4v16h18M6 15l5-6 4 3 6-7m-5 0h5v5",
  world: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  out: "M6 18 18 6M7 6h11v11",
  calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
};
function Mark({ name, size = 17 }: { name: keyof typeof marks; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={marks[name]} /></svg>
  );
}

function nameOf(item: Report) {
  return item.source_attribution || item.representative_source || item.source_id || "原文";
}

function Byline({ item, badge }: { item: Report; badge?: string }) {
  const stamp = item.published_at || item.last_updated_at;
  const href = safeLink(item.representative_url);
  const license = safeLink(item.license_url);
  return (
    <div className={css.byline}>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" title="另開原文">
          {nameOf(item)}<Mark name="out" size={14} />
        </a>
      ) : nameOf(item)}
      {item.credit_author && <span>{item.credit_author}</span>}
      {license && <a href={license} target="_blank" rel="noopener noreferrer">
        {license.includes("creativecommons.org") ? "CC BY" : "開放政府授權"}
      </a>}
      {stamp && <time dateTime={stamp}>{!item.published_at && "更新 "}{shortTime(stamp)}</time>}
      {badge && <span>{status(badge)}</span>}
    </div>
  );
}

function artwork({ desk, title }: Headline) {
  if (desk === "world") return /海運|航運|貨輪|出口|貿易|關稅|封鎖|港口|航道|\b(?:export|tariffs?|trade|maritime|shipping|strait|port)\b/i.test(title) ? "world" : "diplomacy";
  if (desk === "technology") return /半導體|製程|晶片|晶圓|記憶體|台積電|輝達|\b(?:chips?|semiconductors?|tsmc|wafer|gpu|nvidia)\b/i.test(title) ? "technology" : "network";
  return "finance";
}

function Cover({ item, large = false }: { item: Headline; large?: boolean }) {
  const [failed, fail] = useState(false);
  const width = large ? 960 : 300;
  return (
    <figure className={large ? css.cover : css.thumb} aria-label={deskNames[item.desk] + "主題插畫"}>
      {failed ? <NewsHorizon /> : (
        <Image alt="" unoptimized src={"/ola/" + artwork(item) + "-" + width + ".jpg"}
          width={width} height={width * 2 / 3} loading={large ? "eager" : "lazy"}
          fetchPriority={large ? "high" : "auto"} onError={() => fail(true)} />
      )}
      <figcaption>{large ? "主題示意圖" : "示意"}</figcaption>
    </figure>
  );
}

function Digest({ item, expanded = false }: { item: Headline; expanded?: boolean }) {
  const brief = item.summary_zh;
  if (!brief) return expanded && !item.rights?.requires_unmodified_display && item.summary
    ? <p className={css.intro} lang={/[一-龥]/.test(item.summary) ? "zh-Hant" : "en"}>{item.summary}</p> : null;
  const from = [item, ...(item.related_reports ?? [])].filter(r => brief.source_ids.includes(r.source_id || ""));
  const model = brief.method === "local_model";
  const label = model ? "AI 繁中摘要" : "原文導言";
  const credit = from.map(nameOf).join("、");
  const content = <p className={css.intro} lang="zh-Hant" data-summary={brief.method}>
    <span>{label}{from.length && (from.length > 1 || from[0] !== item) ? " · " + credit : ""}</span>{brief.text}
  </p>;
  if (expanded || model) return content;
  return (
    <details className={css.digest}>
      <summary>{label}{from[0] && from[0] !== item ? " · " + credit : ""}</summary>
      <p className={css.intro} lang="zh-Hant" data-summary={brief.method}>{brief.text}</p>
    </details>
  );
}

function Related({ item, expanded = false, inDialog = false }: { item: Headline; expanded?: boolean; inDialog?: boolean }) {
  const { go } = useRoute();
  const reports = item.related_reports;
  if (!reports?.length) return null;
  return (
    <details className={css.related} open={expanded} data-related="">
      <summary>{reports.length + 1} 家報導<span>{reports.map(nameOf).join("、")}</span></summary>
      {reports.map(r => (
        <div key={r.source_id}>
          <Byline item={r} />
          {inDialog ? <span>{r.title}</span> :
            <button className="text" onClick={() => go({ detail: "event", id: r.event_id })}>{r.title}</button>}
        </div>
      ))}
      <small>{!item.summary_zh && "這組目前沒有可用的繁中摘要，請對照各家原文。"}查證狀態以各事件的原始證據為準。</small>
    </details>
  );
}

// Reuse the open edition. Never attach a translation to a changed headline or
// a corrected event while the prior edition is still visible.
export function EditionContext({ article }: { article: Article }) {
  const { data, error } = useReadingEdition(useRoute().preview);
  const item = data?.highlights.find(row => row.id === article.id) ?? data?.more_reports?.find(row => row.id === article.id);
  if (error || !item || item.title !== article.title || item.last_updated_at !== article.last_updated_at ||
      (!item.summary_zh && !item.related_reports?.length)) return null;
  return (
    <div className={css.context} data-desk={item.desk}>
      <Byline item={item} />
      {item.summary_zh && item.summary_zh.text !== article.summary && <Digest item={item} expanded />}
      <Related item={item} expanded inDialog />
    </div>
  );
}

function Feature({ item }: { item: Headline }) {
  const { go } = useRoute();
  const open = () => go({ detail: "event", id: item.id });
  return (
    <div className={css.feature} data-ola-lead="" data-desk={item.desk}>
      <Cover key={item.id} item={item} large />
      <div className={css.copy}>
        <div className={css.kicker}>本期焦點<span />{deskNames[item.desk]}</div>
        <h2><button onClick={open}>{item.title}</button></h2>
        <Byline item={item} badge={item.verification_status} />
        <Digest item={item} expanded />
        <Related item={item} />
        <button className={css.open} onClick={open}>閱讀與查證<Mark name="arrow" /></button>
      </div>
    </div>
  );
}

function Story({ item, featured = false, compare = false, listed = false }: {
  item: Headline; featured?: boolean; compare?: boolean; listed?: boolean;
}) {
  const { go } = useRoute();
  return (
    <div className={featured ? css.featuredRow : css.entry} data-desk={item.desk}>
      {featured && <Cover item={item} />}
      <div>
        {(featured || listed) && <b><Mark name={item.desk} />{deskNames[item.desk]}</b>}
        <h3>
          <button onClick={() => go({ detail: "event", id: item.id })}>{item.title}</button>
        </h3>
        <Byline item={item} badge={item.verification_status === "corrected" ? "corrected" : undefined} />
        <Digest item={item} expanded={listed} />
        <Related item={item} expanded={compare} />
      </div>
    </div>
  );
}

function Release({ item }: { item: EditionRelease }) {
  const { go } = useRoute();
  const released = item.status === "released";
  const due = item.status === "due";
  const value = releaseValue(item);
  const when = releaseTime(item);
  return (
    <button className={css.release} onClick={() => go(releaseRoute(item), true)} data-status={item.status}>
      <span>
        {releaseLabel(item)}
        {released ? (
          <small>
            統計期 {item.reference_period}{item.release_stage_label && " · " + item.release_stage_label}
            {item.acquisition_status !== "complete" && " · " + status(item.acquisition_status)}
          </small>
        ) : (
          <small>{due ? "到期未取得" : "預定公布"}{item.scheduled_date && " · 僅日期"}</small>
        )}
      </span>
      {released ? <strong>{value || "待補"}</strong> : <time>{when || "時間待確認"}</time>}
    </button>
  );
}

function Calendar({ calendar }: { calendar: Edition["calendar"] }) {
  const { go } = useRoute();
  const recent = calendar.releases.filter((r) => r.status === "released");
  const schedule = calendar.releases.filter((r) => r.status !== "released");
  return (
    <aside className={css.calendar} aria-label="經濟日曆">
      <div className={css.bar}>
        <h2><Mark name="calendar" size={22} />經濟日曆</h2>
        <button onClick={() => go({ view: "macro" }, true)}>看總經<Mark name="arrow" /></button>
      </div>
      {!!recent.length && (
        <>
          <h3>近期公布</h3>
          {recent.map((item) => <Release item={item} key={item.id} />)}
        </>
      )}
      {!!schedule.length && (
        <>
          <h3>公布時程<span>台北時間</span></h3>
          {schedule.map((item) => <Release item={item} key={item.id} />)}
        </>
      )}
      {!calendar.releases.length && <p>目前沒有可顯示的官方公布資料。</p>}
      <small className={css.note}>
        {calendar.status !== "current" ? "日曆資料不完整，" : ""}點選項目查看期別與官方來源。
      </small>
    </aside>
  );
}

function Front({ edition }: { edition: Edition }) {
  const { go, p } = useRoute();
  const [text, setText] = useState("");
  const mode = p.reading === "compare" || p.reading === "zh" ? p.reading : "all";
  const topic = desks.find(key => key === p.desk) || "";
  const latest = p.sort === "latest";
  const listView = mode !== "all" || latest || !!topic || !!text.trim();
  const top = edition.highlights.filter((item, index, rows) => rows.findIndex((r) => r.desk === item.desk) === index);
  const other = edition.highlights.filter((item) => !top.includes(item));
  const more = edition.more_reports ?? [];
  const stories = filterEdition(edition, topic, text, latest);
  const compared = stories.filter(item => item.related_reports?.length);
  const chinese = stories.filter(item => item.summary_zh);
  const tabs = [
    ["all", "全部焦點", stories],
    ["compare", "多方報導", compared],
    ["zh", "繁中摘要", chinese],
  ] as const;
  const selection = tabs.find(([key]) => key === mode) ?? tabs[0];
  const heading = [topic && deskNames[topic], selection[1]].filter(Boolean).join(" · ");
  function reset() {
    setText("");
    go({ desk: "", reading: "", sort: "" });
  }
  return (
    <>
      <div className={css.tools}>
        <div className={css.reading} role="group" aria-label="閱讀方式">
          {tabs.map(([key, name, rows]) => (
            <button key={key} aria-pressed={mode === key} onClick={() => go({ reading: key === "all" ? "" : key })}>
              {name}<span>{rows.length}</span>
            </button>
          ))}
        </div>
        <div className={css.refine} role="group" aria-label="篩選本期新聞">
          <label>
            <Mark name="search" />
            <input type="search" placeholder="搜尋本期" aria-label="搜尋本期標題、摘要或媒體" autoComplete="off"
              spellCheck={false} maxLength={100} value={text} onChange={e => setText(e.target.value)} />
          </label>
          <select aria-label="新聞主題" value={topic} onChange={e => go({ desk: e.target.value })}>
            <option value="">全部主題</option>
            {desks.map(key => <option value={key} key={key}>{deskNames[key]}</option>)}
          </select>
          <select aria-label="新聞排序" value={latest ? "latest" : ""} onChange={e => go({ sort: e.target.value })}>
            <option value="">精選優先</option>
            <option value="latest">最新優先</option>
          </select>
        </div>
      </div>
      <div className={css.spread}>
        <div className={css.front}>
          {listView ? (
            <section className={css.selection} aria-label={heading}>
              <div className={css.bar}>
                <h2 aria-live="polite">{heading}<small>{selection[2].length} 則</small></h2>
                <button onClick={reset}>清除篩選</button>
              </div>
              {mode === "compare" && <p>同一件事，並列各家原標題與出處。點標題查看事件，點來源開原文。</p>}
              {mode === "zh" && <p>刊載來源提供的繁中導言，或由本機 AI 依授權資料整理。摘要可回查原文。</p>}
              {latest && <p>按主文發布時間由新到舊排列，未提供時採用更新時間。</p>}
              {selection[2].map(item => <Story item={item} key={item.id} listed compare={mode === "compare"} />)}
              {!selection[2].length && <p role="status">本期沒有符合的報導。可清除篩選或從上方搜尋歷史資料。</p>}
            </section>
          ) : top.length > 0 ? (
            <>
              <Feature item={top[0]} />
              <div className={css.also}>
                {top.slice(1).map((item) => <Story item={item} key={item.id} featured />)}
              </div>
            </>
          ) : (
            <div className={css.empty}>
              <h2>目前沒有符合條件的精選新聞</h2>
              <p>可切換地區查看最新報導，或到資料中心確認來源狀態。</p>
              <button onClick={() => go({ presentation: "global" }, true)}>瀏覽全球報導</button>
            </div>
          )}
        </div>
        <Calendar calendar={edition.calendar} />
      </div>
      {!listView && <div className={css.desks}>
        {desks.map((desk) => {
          const section = sections[desk];
          const articles = other.filter((item) => item.desk === desk);
          const extra = more.filter((item) => item.desk === desk);
          return (
            <section key={desk} data-desk={desk} aria-label={section.title}>
              <div className={css.bar}>
                <h2><Mark name={desk} size={21} />{section.title}</h2>
                <button onClick={() => go({ view: "domain", presentation: "global", domain: section.domain }, true)}>
                  {section.more}<Mark name="arrow" />
                </button>
              </div>
              {articles.map((item) => <Story item={item} key={item.id} />)}
              {!!extra.length && <details className={css.more} data-more={desk}>
                <summary>延伸閱讀 · {extra.length} 則</summary>
                {extra.map(item => <Story item={item} key={item.id} />)}
              </details>}
              {!articles.length && !extra.length && <p>這個主題暫無其他精選報導。</p>}
            </section>
          );
        })}
      </div>}
      <footer className={css.footer}>
        <details>
          <summary>選稿與資料範圍</summary>
          <p>從近七天有來源的事件中，依時間、主題和查證狀態選出科技、市場與國際新聞。略過例行申報、一般天氣警報與台灣政黨口水。標題保留原文，點來源可開啟報導。</p>
          <p>各主題最多五則精選，另附最多四則延伸閱讀。上方的多方報導與繁中摘要也包含延伸閱讀。</p>
          <p>相近報導由系統比對，可能誤併或漏併。AI 繁中摘要依列出的來源編寫，可能有誤，以原文為準。插畫為主題示意。</p>
          <p>日曆節錄前七天至未來三十天的台美官方資料。數值為本站取得的版本，可能包含修訂。預定時間不代表已取得結果。</p>
        </details>
        <button onClick={() => go({ presentation: "global" }, true)}>最新報導與來源<Mark name="arrow" /></button>
      </footer>
    </>
  );
}

export function Newsroom() {
  const { go, preview } = useRoute();
  const read = useReadingEdition(preview);
  const result = read.result;
  const health = result && editionHealth(result);
  return (
    <div className={css.edition}>
      <div className="filters">
        <Tabs title="地區視角" items={editionLenses} value="edition" onChange={(v) => {
          if (v !== "edition") go({ presentation: v, region_match: v === "taiwan_us_focus" ? "related" : "direct" }, true);
        }} />
        {result && health && (
          <div className={css.fresh}>
            <span>編整於 {time(result.generated_at)}</span>
            <button data-warn={health.warn} onClick={() => go({ panel: "data" })}>
              {health.label}
              <Mark name="arrow" size={15} />
            </button>
          </div>
        )}
      </div>
      {read.error && <div className={css.retry} role="alert">
        <span>{read.error}{read.data && "，顯示上次成功讀取的內容，數據可能已更新。"}</span>
        <button onClick={read.retry} disabled={read.loading}>{read.loading ? "連線中…" : "重新連線"}</button>
      </div>}
      {read.loading && !read.error && (read.data ? <p role="status">正在更新，仍可閱讀上一版。</p> :
        <div className={css.loading} role="status"><span>正在讀取新聞與日曆…</span></div>)}
      {read.data && <Front edition={read.data} />}
    </div>
  );
}
