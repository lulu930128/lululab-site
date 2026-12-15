import { useRead, useRoute, Pending, More } from "./client";
import { markets, type Article, type Snapshot, type Company } from "./contracts";
import { Row, CompanyLink, Tabs, Health, Targets, DocumentRow, status } from "./common";

const landing = { overview: "總覽", news: "公司新聞", disclosures: "官方公告", directory: "公司目錄" };
const detail = {
  news: "最新新聞",
  disclosures: "官方公告",
  events: "事件",
  evidence: "證據",
  company: "公司資料",
};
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
    limit: preview ? 5 : news ? 10 : exchange ? 12 : 20,
  });
  return (
    <>
      <Targets result={read.result} />
      <small>
        {op === "disclosures" ? "公告僅涵蓋來源提供的時間範圍。" : "採集為盡力覆蓋，未觀測到新聞仍可能有消息。"}
      </small>
      {read.data?.slice(0, news ? 200 : undefined).map((x) => (
        <DocumentRow key={x.id} item={x} />
      ))}
      {read.data?.length === 0 && <p>查無此範圍的紀錄</p>}
      {preview ? (
        <Pending read={read} />
      ) : (
        <More read={read} label="載入較早資料" capped={news && (read.data?.length || 0) >= 200} />
      )}
    </>
  );
}
function Directory({ market, q }: { market: string; q?: string }) {
  const read = useRead<Company[]>("companies", { market, q, limit: 12 });
  return (
    <section>
      <h2>{q ? "搜尋「" + q + "」" : "公司目錄"}</h2>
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
function Lookup({ market, symbol, q }: { market: string; symbol?: string; q?: string }) {
  const { go } = useRoute();
  return (
    <form
      className="tools"
      key={market + (q || symbol || "")}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget),
          m = String(data.get("market")),
          term = String(data.get("term")).trim();
        go(
          symbol
            ? { view: "company", exchange: m, symbol: term.toUpperCase() }
            : { view: "stocks", market: m, q: term, tab: "directory" },
          true,
        );
      }}
    >
      <label>
        市場
        <select
          name="market"
          defaultValue={market}
          onChange={(e) => {
            if (!symbol) go({ market: e.target.value });
          }}
        >
          {markets.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </label>
      <input
        name="term"
        type="search"
        aria-label={symbol ? "股票代號" : "公司名稱或代號"}
        placeholder={symbol ? "股票代號" : "公司名稱或代號"}
        defaultValue={q || symbol}
        required={!!symbol}
        maxLength={symbol ? 12 : 200}
      />
      <button>{symbol ? "切換個股" : "搜尋公司"}</button>
    </form>
  );
}
export function Companies() {
  const { p, go } = useRoute(),
    market = p.market || "TWSE",
    tab = p.tab || (p.q ? "directory" : "overview");
  return (
    <>
      <div className="filters">
        <Tabs title="股票情報" value={tab} items={landing} onChange={(tab) => go({ tab })} />
        <Lookup market={market} q={p.q} />
      </div>
      {!markets.includes(market) ? (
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
                  {market} · {t === "news" ? "公司新聞" : "官方公告"}
                </h2>
                <Lane
                  op={t === "news" ? "companyNews" : "disclosures"}
                  markets={[market]}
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
      <h3>識別碼</h3>
      {e.identifiers?.length ? (
        e.identifiers.map((i, n) => (
          <article key={n}>
            {i.authority} / {i.namespace}　{i.value} · {i.status} · {i.method}
          </article>
        ))
      ) : (
        <p>尚無識別碼</p>
      )}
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
      <h3>關聯</h3>
      {x.relations.map((r, n) => (
        <article key={n}>
          {r.from.canonical_name} → {r.to.canonical_name}
          <br />
          <small>
            {r.relation_type} · {r.method} {r.confidence != null && Math.round(r.confidence * 100) + "%"}
          </small>
        </article>
      ))}
    </>
  );
}
export function Dossier() {
  const { p, go } = useRoute(),
    { exchange, symbol } = p,
    tab = p.tab || "news";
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
        <button onClick={() => go({ view: "stocks", market: exchange }, true)}>← 股票情報</button>
        <Lookup market={exchange} symbol={symbol} />
      </div>
      <div className="columns">
        <section>
          <h2>
            {exchange} {symbol}　{x?.entity.canonical_name}
          </h2>
          <Tabs title="公司詳情" items={detail} value={tab} onChange={(tab) => go({ tab })} />
          {["news", "disclosures"].map((t) => (
            <div hidden={tab !== t} key={t}>
              <Lane op={t === "news" ? "stockNews" : "disclosures"} exchange={exchange} symbol={symbol} />
            </div>
          ))}
          {tab === "events" &&
            x &&
            (x.latest_events?.length ? (
              x.latest_events.map((item) => <Row key={item.id} item={item} />)
            ) : (
              <p>尚無通過事件門檻的紀錄。</p>
            ))}
          {tab === "evidence" &&
            x &&
            (x.latest_documents?.length ? (
              x.latest_documents.map((item) => <DocumentRow key={item.id} item={item} />)
            ) : (
              <p>尚無已解析的來源文件。</p>
            ))}
          {tab === "company" && x && <Facts item={x} security={security} />}
        </section>
        <aside>
          <section className="surface-paper">
            <h2>公司資料狀態</h2>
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
                      {!m ? "缺少主檔快照" : m.truncated ? "主檔已截斷" : "主檔不完整"}，無法據此判斷公司是否存在。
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
