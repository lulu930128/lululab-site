import { useState, type ReactNode } from "react";
import { domains, safeLink, type Article, type Company, type State, type Envelope } from "./contracts";
import { useRoute } from "./client";

export const label = (dict: Record<string, string>, id?: string) =>
  id && Object.hasOwn(dict, id) ? dict[id] : id || "未提供";
const statuses = {
  current: "有效",
  complete: "齊備",
  healthy: "正常",
  failed: "失敗",
  unknown: "未知",
  disabled: "未啟用",
  partial: "部分資料",
  stale: "已逾期",
  missing: "尚未取得",
  degraded: "來源異常",
  scheduled: "尚未發布",
  due: "已到期",
  released: "已發布",
  active: "持續追蹤",
  emerging: "新出現",
  low: "低",
  medium: "中",
  high: "高",
  critical: "重大",
  official_confirmed: "官方確認",
  primary_source_confirmed: "一手來源確認",
  multi_source: "多源佐證",
  single_source: "單一來源",
  unverified: "待查證",
  disputed: "有爭議",
  corrected: "已更正",
  retracted: "已撤回",
};
export const status = (id?: string) => label(statuses, id || "unknown");
export function time(value?: string, short = false) {
  if (!value || !Number.isFinite(Date.parse(value))) return "未提供";
  return new Intl.DateTimeFormat("zh-TW", {
    timeZone: "Asia/Taipei",
    year: short ? undefined : "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}
export function Stamp({ value, title }: { value?: string; title: string }) {
  const [now] = useState(() => Date.now());
  const future = !!value && Date.parse(value) > now;
  return (
    <>
      {title} <time dateTime={value}>{time(value)}</time>
      {future && <em>{title === "事件" ? "未來日期，未證實發生" : "來源時間在未來，待核對"}</em>}
    </>
  );
}
export function LinkOut({
  url,
  children = "開啟原文",
  official = false,
}: {
  url?: string;
  children?: ReactNode;
  official?: boolean;
}) {
  const href = safeLink(url, official);
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children} ↗
    </a>
  ) : (
    <>{children === "開啟原文" ? "" : children}</>
  );
}
export function Options({
  title,
  value,
  items,
  onChange,
}: {
  title: string;
  value: string;
  items: Record<string, string>;
  onChange: (v: string) => void;
}) {
  return (
    <label>
      {title}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(items).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Tabs({
  title,
  value,
  items,
  onChange,
}: {
  title: string;
  value: string;
  items: Record<string, string>;
  onChange: (v: string) => void;
}) {
  return (
    <nav
      aria-label={title}
      className="tabs"
      onKeyDown={(e) => {
        const all = Array.from(e.currentTarget.querySelectorAll("button"));
        const i = all.indexOf(e.target as HTMLButtonElement);
        const j = (
          { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 } as Record<string, number>
        )[e.key];
        if (typeof j === "number") {
          e.preventDefault();
          const el = all[(j + all.length) % all.length];
          el.focus();
          el.click();
        }
      }}
    >
      {Object.entries(items).map(([v, l]) => (
        <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </nav>
  );
}
export function Health({
  result,
  full = false,
}: {
  result?: State & { generated_at?: string };
  full?: boolean;
}) {
  if (!result) return null;
  const { coverage: c, freshness: f, warnings: w } = result;
  return (
    <div className="health">
      <span data-warn={f?.status !== "current" || c?.status !== "current"}>
        時效 {status(f?.status)} · 覆蓋 {status(c?.status)}
      </span>
      {f?.data_as_of && <span>截至 {time(f.data_as_of)}</span>}
      {c?.filter_coverage && <span>篩選範圍覆蓋 {status(c.filter_coverage.status)}</span>}
      {full && (
        <>
          <span>
            來源成功 {c?.successful_sources ?? "—"} / {c?.expected_sources ?? "—"}　失敗{" "}
            {c?.failed_sources ?? "—"}
            　停用 {c?.disabled_sources ?? "—"}
          </span>
          <span>產生 {time(result.generated_at)}</span>
        </>
      )}
      {!!w?.length && (
        <details>
          <summary>{w.length} 項提醒</summary>
          {w.map((r, i) => (
            <p key={i}>
              {typeof r === "string" ? r : [r.source_id, r.code, r.message].filter(Boolean).join(" · ")}
            </p>
          ))}
        </details>
      )}
    </div>
  );
}
export function Visual({ item }: { item: Article }) {
  const [failed, set] = useState(false),
    m = item.representative_media;
  const url = m?.display_policy === "remote_embed" && safeLink(m.url, true);
  if (!m || !url || failed) return null;
  return (
    <figure>
      {/* Authorized remote embeds must not pass through an image optimizer or cache. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={item.title || item.canonical_title || ""}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => set(true)}
      />
      <figcaption>
        {m.attribution} · {m.rights_class}
      </figcaption>
    </figure>
  );
}
export function CompanyLink({ item, market }: { item: Company; market?: string }) {
  const { go, p } = useRoute();
  const stocks =
    item.securities?.filter((s) => s.exchange && s.ticker && (!market || market === s.exchange)) || [];
  return (
    <>
      {stocks.length
        ? stocks.map((s) =>
            p.view === "company" && !p.panel && p.exchange === s.exchange && p.symbol === s.ticker ? (
              <span key={s.exchange + s.ticker}>
                {s.exchange} {s.ticker}
              </span>
            ) : (
              <button
                className="text"
                data-anchor={"stock-" + s.exchange + "-" + s.ticker}
                key={s.exchange + s.ticker}
                onClick={() => go({ view: "company", exchange: s.exchange, symbol: s.ticker }, true)}
              >
                {item.canonical_name} · {s.exchange} {s.ticker}
              </button>
            ),
          )
        : item.canonical_name}
    </>
  );
}
export function DocumentRow({
  item: d,
  compact,
  proof = false,
}: {
  item: Article;
  compact?: boolean;
  proof?: boolean;
}) {
  const { go } = useRoute();
  return (
    <article>
      <small>
        {d.authority_class && label({ official: "官方" }, d.authority_class) + " · "}
        {d.source_attribution || d.source_name || d.source_id}　
        <Stamp title={d.published_at ? "發布" : "收錄"} value={d.published_at || d.observed_at} />
        {d.fetched_at && (
          <>
            {" "}
            · <Stamp title="取得" value={d.fetched_at} />
          </>
        )}
      </small>
      <h3>
        <LinkOut url={d.canonical_url}>{d.title}</LinkOut>
      </h3>
      {d.rights?.requires_unmodified_display ? (
        <small>依來源規範保留原始標題與連結</small>
      ) : (
        d.summary &&
        (compact ? (
          <details>
            <summary>閱讀摘要</summary>
            <p>{d.summary}</p>
          </details>
        ) : (
          <p>{d.summary}</p>
        ))
      )}
      <small>
        {d.evidence_role || d.entity_context?.role} {d.publisher && "原始出版者 " + d.publisher}
      </small>
      {proof && d.id && (
        <button
          className="text proof"
          data-anchor={"doc-" + d.id}
          onClick={() => go({ detail: "document", id: d.id })}
        >
          查證來源 →
        </button>
      )}
      {!!d.companies?.length && (
        <>
          <div className="tools">
            {d.companies.map((c) => (
              <CompanyLink key={c.id} item={c} />
            ))}
          </div>
          <details>
            <summary>公司關聯依據</summary>
            {d.companies.map((c) => (
              <p key={c.id}>
                {c.canonical_name} · {c.entity_context?.method || "未提供"}{" "}
                {c.entity_context?.confidence != null && Math.round(c.entity_context.confidence * 100) + "%"}
              </p>
            ))}
            <p>
              來源 {d.source_name || d.source_id} · 出版者{" "}
              {d.publisher_key === "unknown" ? "未辨識" : d.publisher || "未提供"} ·{" "}
              {d.rights?.attribution_required ? "須標示來源" : "未標示署名要求"}
            </p>
          </details>
        </>
      )}
    </article>
  );
}
export function Row({
  item: x,
  story = false,
  lead = false,
}: {
  item: Article;
  story?: boolean;
  lead?: boolean;
}) {
  const { go } = useRoute();
  return (
    <article className={lead ? "lead" : "row"}>
      <Visual item={x} />
      <small>
        {story ? "聚合報導 · " + status(x.status) : label(domains, x.primary_domain || x.domain)}　
        {status(x.verification_status)}　
        <Stamp title={story ? "追蹤更新" : "更新"} value={x.last_updated_at || x.last_seen_at} />
        {x.occurred_at && (
          <>
            {" "}
            · <Stamp title="事件" value={x.occurred_at} />
          </>
        )}
        {x.published_at && (
          <>
            {" "}
            · <Stamp title="發布" value={x.published_at} />
          </>
        )}
      </small>
      <h3>
        <button data-anchor={x.id} onClick={() => go({ detail: story ? "story" : "event", id: x.id })}>
          {x.title || x.canonical_title}
        </button>
      </h3>
      {x.summary && <p>{x.summary}</p>}
      <small>
        {x.representative_publisher || x.representative_source}　{x.independent_source_count ?? "—"}{" "}
        個獨立來源 · {x.evidence_count ?? x.document_count ?? "—"} 份文件
      </small>
      {lead && (
        <div className="tools">
          <button onClick={() => go({ detail: "event", id: x.id })}>閱讀與查證 →</button>
          <LinkOut url={x.representative_url} />
        </div>
      )}
    </article>
  );
}
export function Targets({ result }: { result?: Envelope<unknown> }) {
  const c = result?.coverage?.taiwan || result?.coverage;
  return (
    <>
      <Health result={result} />
      {result?.coverage?.taiwan && (
        <p>
          台灣 {status(c?.status)} · 美國 {status(result.coverage.us?.status)}
        </p>
      )}
      {c && (
        <div>
          <small>
            {c.scope === "all_eligible_targets"
              ? "全部合格標的"
              : c.scope === "stock"
                ? "指定股票"
                : "有限範圍"}{" "}
            · {label({ best_effort: "盡力覆蓋", bounded_window: "有限期間" }, c.guarantee)}
          </small>
          {(c.registered_targets != null || c.enabled_targets != null) && (
            <p>
              <small>
                已註冊 {c.registered_targets ?? "—"} · 啟用 {c.enabled_targets ?? "—"} /{" "}
                {c.eligible_targets ?? "—"} · 近期成功 {c.recent_success_targets ?? "—"} · 當前文章{" "}
                {c.current_targets ?? "—"} · 無資料 {c.no_data_targets ?? "—"} · 失敗{" "}
                {c.failed_targets ?? "—"}
              </small>
            </p>
          )}
        </div>
      )}
    </>
  );
}
