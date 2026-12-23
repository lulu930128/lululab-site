import { useRef } from "react";
import { useRead, useRoute, Pending, More } from "./client";
import { markets, type Article, type Snapshot, type Company } from "./contracts";
import { Row, CompanyLink, Tabs, Health, Targets, DocumentRow, status, time } from "./common";

const landing = { overview: "總覽", news: "公司新聞", disclosures: "官方公告", directory: "公司目錄" };
const detail = { overview: "總覽", activity: "最新動態", company: "公司資料", evidence: "原始資料" };
const sources = { activity: "全部", news: "新聞", disclosures: "官方公告", events: "事件" };

export function Lookup({ global = false }: { global?: boolean }) {
  const { p, go } = useRoute();
  const market = (global ? p.scopeMarket : p.market) || "";
  const term = (global ? p.query : p.q) || "";
  const composing = useRef(false);
  function submit(q: string, m: string) {
    if (global) go({ query: q, scopeMarket: m });
    else go({ view: "stocks", market: m, q, tab: "directory" }, true);
  }
  return (
    <form
      className="tools lookup"
      onSubmit={(e) => {
        e.preventDefault();
        if (!composing.current) submit(String(new FormData(e.currentTarget).get("term")).trim(), market);
      }}
    >
      <label>
        市場
        <select
          aria-label="市場"
          value={market}
          onChange={(e) => (global ? go({ scopeMarket: e.target.value }) : go({ market: e.target.value }))}
        >
          <option value="">全部市場</option>
          {markets.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <input
        autoFocus={global}
        name="term"
        key={term}
        defaultValue={term}
        type="search"
        maxLength={200}
        onCompositionStart={() => (composing.current = true)}
        onCompositionEnd={() => (composing.current = false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (composing.current || e.nativeEvent.isComposing)) e.preventDefault();
        }}
        aria-label={global ? "搜尋關鍵字" : "公司名稱或代號"}
        placeholder={global ? "公司、代號、事件、報導或文件" : "公司名稱、股票代號"}
      />
      <button>{global ? "查詢" : "搜尋公司"}</button>
      {term && (
        <button type="button" onClick={() => submit("", market)}>
          清除
        </button>
      )}
    </form>
  );
}
export function MarketBrief() {
  const { go } = useRoute();
  return (
    <div className="columns equal bulletin">
      {["disclosures", "companyNews"].map((op) => (
        <section key={op}>
          <header>
            <h2>{op === "disclosures" ? "最新公告" : "公司新聞"}</h2>
            <button
              className="text"
              onClick={() => go({ view: "stocks", tab: op === "disclosures" ? "disclosures" : "news" }, true)}
            >
              台美四市場 →
            </button>
          </header>
          <Lane op={op} markets={markets} preview />
        </section>
      ))}
    </div>
  );
}
export function Lane({
  op,
  markets,
  exchange,
  symbol,
  preview = false,
}: {
  op: string;
  markets?: string[];
  exchange?: string;
  symbol?: string;
  preview?: boolean;
}) {
  const news = op === "stockNews";
  const read = useRead<Article[]>(op, {
    markets,
    exchange,
    symbol,
    limit: preview ? 3 : news ? 10 : exchange ? 12 : 20,
  });
  return (
    <>
      {preview ? (
        read.result && (
          <details>
            <summary>來源與覆蓋</summary>
            <Targets result={read.result} />
          </details>
        )
      ) : (
        <Targets result={read.result} />
      )}
      {!preview && (
        <small>
          {op === "disclosures"
            ? "公告僅涵蓋來源提供的時間範圍。"
            : "採集為盡力覆蓋，未觀測到新聞仍可能有消息。"}
        </small>
      )}
      {read.data?.slice(0, news ? 200 : undefined).map((x) => (
        <DocumentRow key={x.id} item={x} compact={preview} proof />
      ))}
      {read.data?.length === 0 && <p>此範圍未取得紀錄，來源覆蓋可能不完整。</p>}
      {preview ? (
        <Pending read={read} />
      ) : (
        <More read={read} label="載入較早資料" capped={news && (read.data?.length || 0) >= 200} />
      )}
    </>
  );
}
export function Directory({ market, q }: { market: string; q?: string }) {
  const { go } = useRoute();
  const symbol = q?.toUpperCase() || "";
  const exact =
    market &&
    (market === "TWSE" || market === "TPEX" ? /^[A-Z0-9]{4,12}$/ : /^[A-Z][A-Z0-9.-]{0,11}$/).test(symbol);
  const read = useRead<Company[]>("companies", { market: market || undefined, q: q || undefined, limit: 12 });
  return (
    <section>
      <h2>{q ? "公司 · " + (market || "全部市場") + "「" + q + "」" : "公司目錄"}</h2>
      {exact && (
        <button onClick={() => go({ view: "company", exchange: market, symbol }, true)}>
          直接查代號 {market} {symbol} →
        </button>
      )}
      <Health result={read.result} />
      {read.data?.map((c) => (
        <article key={c.id}>
          <CompanyLink item={c} market={market} />
        </article>
      ))}
      {read.data?.length === 0 && <p>查無此市場的公司</p>}
      <More read={read} label="更多公司" />
    </section>
  );
}
export function Companies() {
  const { p, go } = useRoute(),
    market = p.market || "",
    tab = Object.hasOwn(landing, p.tab) ? p.tab : p.q ? "directory" : "overview";
  return (
    <>
      <div className="filters">
        <Lookup />
        <Tabs title="股票情報" value={tab} items={landing} onChange={(tab) => go({ tab })} />
      </div>
      {market && !markets.includes(market) ? (
        <p>此市場尚未支援</p>
      ) : tab === "directory" ? (
        <Directory market={market} q={p.q} />
      ) : (
        <div className={tab === "overview" ? "columns equal" : ""}>
          {["news", "disclosures"]
            .filter((t) => tab === "overview" || tab === t)
            .map((t) => (
              <section key={t}>
                <h2>
                  {market || "台美四市場"} · {t === "news" ? "公司新聞" : "官方公告"}
                </h2>
                <Lane
                  op={t === "news" ? "companyNews" : "disclosures"}
                  markets={market ? [market] : markets}
                  preview={tab === "overview"}
                />
                {tab === "overview" && (
                  <button className="text" onClick={() => go({ tab: t })}>
                    查看全部{t === "news" ? "新聞" : "公告"} →
                  </button>
                )}
              </section>
            ))}
        </div>
      )}
    </>
  );
}
function Facts({ item: x, security }: { item: Snapshot; security: string }) {
  const e = x.entity;
  return (
    <>
      <h3>基本資料</h3>
      <p>
        {e.entity_type} · {e.country_code || "國別未提供"} · 產業 {e.metadata?.industry_code || "—"} · 上市{" "}
        {e.metadata?.listing_date || "—"}
      </p>
      <p>
        主檔來源 {x.master_snapshot?.source_id || "—"} · {security}
      </p>
      <details>
        <summary>識別碼</summary>
        {e.identifiers?.length ? (
          e.identifiers.map((i, n) => (
            <article key={n}>
              {i.authority} / {i.namespace}　{i.value} · {i.status} · {i.method}
            </article>
          ))
        ) : (
          <p>尚無識別碼</p>
        )}
      </details>
      <h3>別名</h3>
      {e.aliases?.length ? (
        e.aliases.map((a, n) => (
          <article key={n}>
            {a.alias} · {a.language} · {a.method}
          </article>
        ))
      ) : (
        <p>尚無別名</p>
      )}
      <h3>已知關聯</h3>
      <Relations item={x} />
    </>
  );
}
function Relations({ item }: { item: Snapshot }) {
  const { preview } = useRoute();
  const read = useRead<Snapshot["relations"]>(
    "companyRelations",
    preview ? null : { entity: item.entity.id, limit: 12 },
  );
  const rows = read.data ?? item.relations;
  return (
    <>
      {rows.map((r, n) => (
        <article key={n}>
          {r.from.canonical_name} → {r.to.canonical_name}
          <br />
          <small>
            {r.relation_type} · {r.method} {r.confidence != null && Math.round(r.confidence * 100) + "%"}
          </small>
        </article>
      ))}
      {!rows.length && <p>快照未列出關聯。</p>}
      <More read={read} label="更多關聯" />
    </>
  );
}
function Research({ item, kind }: { item: Snapshot; kind: "Events" | "Documents" | "Stories" }) {
  const { preview } = useRoute();
  const read = useRead<Article[]>("company" + kind, preview ? null : { entity: item.entity.id, limit: 12 });
  const rows =
    read.data ?? (kind === "Events" ? item.latest_events : kind === "Documents" ? item.latest_documents : []);
  const title = { Events: "事件", Documents: "來源文件", Stories: "聚合報導" }[kind];
  if (preview && kind === "Stories") return null;
  return (
    <section>
      <h2>{title}</h2>
      <Health result={read.result} />
      {!read.data && <small>公司快照節錄</small>}
      {rows.map((x) =>
        kind === "Documents" ? (
          <DocumentRow key={x.id} item={x} proof />
        ) : (
          <Row key={x.id} item={x} story={kind === "Stories"} />
        ),
      )}
      {!rows.length && !read.loading && !read.error && <p>目前沒有符合的{title}。</p>}
      <More read={read} label={"更多" + title} />
    </section>
  );
}
export function Dossier() {
  const { p, go, back, backLabel } = useRoute(),
    { exchange, symbol } = p,
    tab = Object.hasOwn(sources, p.tab) ? "activity" : Object.hasOwn(detail, p.tab) ? p.tab : "overview";

  const valid = markets.includes(exchange) && !!symbol;
  const read = useRead<Snapshot>("stock", valid ? { exchange, symbol } : null);
  const x = read.data,
    c = read.result?.coverage,
    m = x?.master_snapshot;
  const security = "security:" + exchange?.toLowerCase() + ":" + symbol?.toLowerCase();
  if (!valid)
    return (
      <p>
        請提供完整的市場及股票代號。<button onClick={() => go({ view: "stocks" }, true)}>公司目錄</button>
      </p>
    );
  return (
    <>
      <div className="filters">
        <button className="text" onClick={back}>
          ← 返回{backLabel}
        </button>
        <button onClick={() => go({ panel: "search" })}>切換公司</button>
      </div>
      <header className="identity">
        <div>
          <small>
            {exchange}　{symbol}
          </small>
          <h2>{x?.entity.canonical_name || symbol}</h2>
        </div>
        <div>
          產業代碼　{x?.entity.metadata?.industry_code || "未提供"}
          <br />
          <small>快照產生　{time(read.result?.generated_at)}</small>
        </div>
        <Tabs title="公司詳情" items={detail} value={tab} onChange={(tab) => go({ tab })} />
      </header>
      <div className="columns">
        <div>
          {tab === "activity" && (
            <div className="filters">
              <Tabs title="動態來源" items={sources} value={p.tab} onChange={(tab) => go({ tab })} />
              <small>各來源獨立排序與分頁</small>
            </div>
          )}
          {(tab === "overview" || tab === "activity") &&
            (["disclosures", "news", "events"] as const).map((t) => {
              if (tab === "activity" && p.tab !== "activity" && p.tab !== t) return null;
              if (t === "events" && tab === "activity")
                return x ? <Research key={t} item={x} kind="Events" /> : null;
              if (t === "events" && !x) return null;
              return (
                <section key={t}>
                  <header>
                    <h2>{sources[t]}</h2>
                    {tab === "overview" && (
                      <button className="text" onClick={() => go({ tab: t })}>
                        查看全部 →
                      </button>
                    )}
                  </header>
                  {t === "events" ? (
                    x?.latest_events.length ? (
                      x.latest_events.slice(0, 3).map((item) => <Row key={item.id} item={item} />)
                    ) : (
                      <p>快照未列出事件。</p>
                    )
                  ) : (
                    <Lane
                      op={t === "news" ? "stockNews" : "disclosures"}
                      exchange={exchange}
                      symbol={symbol}
                      preview={tab === "overview"}
                    />
                  )}
                </section>
              );
            })}
          {tab === "evidence" && x && (
            <>
              <Research item={x} kind="Documents" />
              <Research item={x} kind="Stories" />
            </>
          )}
          {tab === "company" && x && (
            <section>
              <Facts item={x} security={security} />
            </section>
          )}
          {!x && !["overview", "news", "disclosures"].includes(p.tab) && <Pending read={read} />}
        </div>
        <aside>
          <section className="surface-paper">
            <h2>資料覆蓋</h2>
            {tab !== "evidence" && (
              <button className="text" onClick={() => go({ tab: "evidence" })}>
                查證原始資料 →
              </button>
            )}
            <Pending read={read}>
              {x && (
                <>
                  <p>
                    {x.entity.aliases
                      ?.slice(0, 3)
                      .map((a) => a.alias)
                      .join(" · ")}
                  </p>
                  <Health result={read.result} />
                  <p>
                    事件 {x.summary?.event_count ?? "—"} · 文件 {x.summary?.document_count ?? "—"}
                  </p>
                  {(!m?.snapshot_complete || m.status !== "complete" || m.truncated) && (
                    <em>
                      {!m ? "缺少主檔快照" : m.truncated ? "主檔已截斷" : "主檔不完整"}
                      ，無法據此判斷公司是否存在。
                    </em>
                  )}
                  <p>
                    主檔 {status(c?.company_master?.status)}
                    <br />
                    重大訊息 {status(c?.official_disclosure?.status)}
                    <br />
                    一般新聞 {status(c?.general_news?.status)}
                  </p>
                </>
              )}
            </Pending>
          </section>
        </aside>
      </div>
    </>
  );
}
