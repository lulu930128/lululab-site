import { useEffect, useRef, useState } from "react";
import { useRead, useRoute, Pending, More } from "./client";
import {
  domains,
  lenses,
  feeds,
  type State,
  type Company,
  type Article,
  type Source,
  type Domain,
  type Brief,
  type Params,
} from "./contracts";
import {
  Health,
  Row,
  Tabs,
  Options,
  DocumentRow,
  CompanyLink,
  Visual,
  LinkOut,
  label,
  time,
  status,
  Stamp,
} from "./common";
import { Lane } from "./Companies";
import { Newsroom, editionLenses, EditionContext } from "./Newsroom";
import { useReadingEdition } from "./reader";
import { editionHealth, shortTime } from "./edition";
import newsCss from "./newsroom.module.css";

function useScope() {
  const { p } = useRoute();
  const home = p.view !== "domain";
  const start = home && !p.country && !p.presentation;
  return {
    presentation: p.presentation || (start ? "taiwan_us_focus" : "global"),
    domain: p.domain || (home ? undefined : "finance"),
    country: p.view === "macro" ? undefined : p.country || undefined,
    region_match: p.region_match || (start ? "related" : "direct"),
    domain_match: p.domain_match || "primary",
  };
}
function Filters({ registry, domainPage = false }: { registry?: Domain[]; domainPage?: boolean }) {
  const scope = useScope(),
    { go } = useRoute();
  function set(key: string, value: string) {
    go({
      presentation: scope.presentation,
      region_match: scope.region_match,
      domain_match: scope.domain_match,
      [key]: value,
      feed: "",
    });
  }
  const options = registry
    ? Object.fromEntries(registry.filter((d) => d.active !== false).map((d) => [d.id, d.label_zh_hant]))
    : domains;
  return (
    <div className="filters">
      <Tabs
        title="地區視角"
        items={domainPage ? lenses : editionLenses}
        value={scope.presentation}
        onChange={(v) => v === "edition" ? go({}, true) : set("presentation", v)}
      />
      <div className="tools">
        <Options
          title="國家"
          items={{
            "": "不限",
            TW: "台灣",
            US: "美國",
            JP: "日本",
            ...(scope.country && !["TW", "US", "JP"].includes(scope.country)
              ? { [scope.country]: scope.country }
              : {}),
          }}
          value={scope.country || ""}
          onChange={(v) => set("country", v)}
        />
        <Options
          title="地區"
          items={{ direct: "當地新聞", related: "相關新聞" }}
          value={scope.region_match}
          onChange={(v) => set("region_match", v)}
        />
        <Options
          title="領域"
          items={domainPage ? options : { "": "全部", ...options }}
          value={scope.domain || ""}
          onChange={(v) => set("domain", v)}
        />
        <Options
          title="分類"
          items={{ primary: "主要領域", any: "含次分類" }}
          value={scope.domain_match}
          onChange={(v) => set("domain_match", v)}
        />
      </div>
    </div>
  );
}
function Gaps({ brief }: { brief?: Brief }) {
  const s = brief?.selection;
  return s ? (
    <div className="health">
      <span>
        入選 {s.selected_count ?? "—"} / {s.requested_count ?? "—"} 則
      </span>
      {s.coverage_gaps?.map((g) => (
        <em key={g}>
          {label(
            {
              no_qualified_regional_events: "此視角尚無合格事件",
              qualified_event_shortfall: "合格事件不足，保留缺口",
            },
            g,
          )}
        </em>
      ))}
    </div>
  ) : null;
}
function Overview({ domain }: { domain: Domain }) {
  const { go } = useRoute(),
    scope = useScope();
  const read = useRead<Article[]>("events", { ...scope, domain: domain.id, limit: 2 });
  return (
    <section>
      <h2>
        <button
          onClick={() =>
            go({
              view: "domain",
              domain: domain.id,
              presentation: scope.presentation,
              region_match: scope.region_match,
            })
          }
        >
          {domain.label_zh_hant} →
        </button>
      </h2>
      <Pending read={read}>
        {read.data?.map((x) => (
          <button key={x.id} className="headline" onClick={() => go({ detail: "event", id: x.id })}>
            {x.title}
          </button>
        ))}
        {read.data?.length === 0 && <small>此領域尚無符合事件</small>}
      </Pending>
    </section>
  );
}
function Feed() {
  const { go, p } = useRoute(),
    scope = useScope();
  const source = p.feed || (scope.presentation === "us_focus" ? "fed-board-press" : "cna-finance");
  const read = useRead<Article[]>("documents", { source, limit: 8 });
  return (
    <section>
      <h2>市場消息</h2>
      <Options title="來源" items={feeds} value={source} onChange={(feed) => go({ feed })} />
      <Pending read={read}>
        {read.data?.map((d) => (
          <DocumentRow key={d.id} item={d} />
        ))}
        {!read.data?.length && <p>此來源暫無文件</p>}
      </Pending>
      <button className="text" onClick={() => go({ view: "macro" }, true)}>
        官方經濟日曆與數值 →
      </button>
    </section>
  );
}
function isEdition(p: Params) {
  return (!p.view || p.view === "home") && !p.presentation && !p.country && !p.domain && !p.feed && !p.region_match && !p.domain_match;
}

export function Home() {
  const { p } = useRoute();
  return isEdition(p) ? <Newsroom /> : <RegionalHome />;
}

function RegionalHome() {
  const [expanded, expand] = useState(false);
  const scope = useScope();
  const registry = useRead<Domain[]>("domains");
  const brief = useRead<Brief>("brief", { ...scope, limit: 12 });
  const events = useRead<Article[]>("events", { ...scope, limit: 12 });
  const stories = useRead<Article[]>("stories", { ...scope, limit: 8 });
  const health = useRead<State>("freshness");
  const highlight = brief.data?.highlights?.[0],
    lead = events.data?.find((e) => e.id === highlight?.id) || highlight;
  return (
    <>
      <Filters registry={registry.data} />
      <div className="columns">
        <div>
          <section className="surface-paper front">
            <h2>本期頭條</h2>
            <Pending read={brief}>
              {lead ? <Row item={lead} key={lead.id} lead /> : <p>此視角尚無通過門檻的頭條。</p>}
              <Gaps brief={brief.data} />
              <Health result={brief.result} />
            </Pending>
            <Pending read={health}>
              {health.result && (
                <small>
                  全站來源成功 {health.result.coverage?.successful_sources ?? "—"} /{" "}
                  {health.result.coverage?.expected_sources ?? "—"} · 資料產生 {time(health.result.generated_at)}
                </small>
              )}
            </Pending>
          </section>
          <section>
            <h2>最新報導</h2>
            <Pending read={stories}>
              {stories.data?.map((x) => (
                <Row item={x} key={x.id} story />
              ))}
              {!stories.data?.length && <p>此範圍尚無聚合報導。</p>}
            </Pending>
          </section>
        </div>
        <aside>
          <section>
            <h2>事件動態</h2>
            <Pending read={events}>
              {events.data?.map((x) => (
                <Signal item={x} key={x.id} />
              ))}
              {!events.data?.length && <p>此範圍尚無事件。</p>}
            </Pending>
          </section>
          {!scope.country &&
            !scope.domain &&
            ["taiwan_us_focus", "us_focus", "taiwan_focus", "global"].includes(scope.presentation) && <Feed />}
        </aside>
      </div>
      <Pending read={registry} />
      <details onToggle={(e) => expand(e.currentTarget.open)}>
        <summary>各領域快覽</summary>
        {expanded && (
          <div className="grid4">
            {registry.data?.filter((x) => x.active !== false).map((x) => (
              <Overview key={x.id} domain={x} />
            ))}
          </div>
        )}
      </details>
    </>
  );
}
function Signal({ item: x }: { item: Article }) {
  const { go } = useRoute();
  return (
    <button className="signal" onClick={() => go({ detail: "event", id: x.id })}>
      <small>
        {time(x.last_updated_at || x.occurred_at, true)} · {label(domains, x.primary_domain)} ·{" "}
        {status(x.verification_status)}
      </small>
      {x.title}
    </button>
  );
}
function Sources({ domain }: { domain: string }) {
  const read = useRead<Source[]>("sources", { domain });
  const fresh = useRead<State>("freshness", { domain });
  return (
    <section>
      <h2>來源與缺口</h2>
      <Pending read={fresh}>
        <Health result={fresh.result} full />
      </Pending>
      <Pending read={read}>
        {read.data?.map((s) => (
          <article key={s.id}>
            <strong>
              <LinkOut url={s.homepage}>{s.name || s.id}</LinkOut>
            </strong>
            <p>
              {s.authority_class || s.source_class} · {status(s.health?.status)}
            </p>
            <small>
              {s.attribution}　最近成功 {time(s.health?.last_success_at)}
            </small>
          </article>
        ))}
      </Pending>
    </section>
  );
}
function Finance() {
  const { go } = useRoute(),
    s = useScope();
  const market =
    s.country ||
    (s.presentation === "japan_focus"
      ? "JP"
      : s.presentation === "us_focus"
        ? "US"
        : s.presentation === "taiwan_us_focus"
          ? "BOTH"
          : "TW");
  const selected =
    market === "US"
      ? ["NASDAQ", "NYSE"]
      : market === "TW"
        ? ["TWSE", "TPEX"]
        : market === "BOTH"
          ? ["TWSE", "TPEX", "NASDAQ", "NYSE"]
          : [];
  return (
    <section>
      <h2>公司動態</h2>
      {selected.length ? (
        <>
          <p>{selected.join(" · ")}</p>
          {["companyNews", "disclosures"].map((op) => (
            <section key={op}>
              <h3>{op === "companyNews" ? "公司新聞" : "官方公告"}</h3>
              <Lane op={op} markets={selected} preview />
              <button
                className="text"
                onClick={() =>
                  go(
                    { view: "stocks", market: selected[0], tab: op === "companyNews" ? "news" : "disclosures" },
                    true,
                  )
                }
              >
                前往 {selected[0]} 全部{op === "companyNews" ? "新聞" : "公告"} →
              </button>
            </section>
          ))}
        </>
      ) : (
        <p>尚未支援{market === "JP" ? "日本" : market}公司新聞與公告。金融事件仍可查閱。</p>
      )}
    </section>
  );
}
export function DomainPage() {
  const registry = useRead<Domain[]>("domains"),
    s = useScope();
  const d = registry.data?.find((d) => d.active !== false && d.id === s.domain);
  const read = useRead<Article[]>("events", d ? { ...s, limit: 18 } : null);
  return (
    <>
      <Filters domainPage registry={registry.data} />
      <Pending read={registry}>
        {!d ? (
          <p>請選擇有效領域。</p>
        ) : (
          <>
            <div className="columns">
              <section>
                <h2>{d.label_zh_hant}觀察</h2>
                <p>{d.description}</p>
                <Health result={read.result} />
                {read.data?.slice(0, 100).map((x, i) => (
                  <Row key={x.id} item={x} lead={!i} />
                ))}
                {read.data?.length === 0 && <p>尚無符合條件的事件</p>}
                <More read={read} capped={(read.data?.length || 0) >= 100} label="載入較早事件" />
              </section>
              <aside>
                {d.id === "finance" && <Finance />}
                <Sources domain={d.id} />
              </aside>
            </div>
          </>
        )}
      </Pending>
    </>
  );
}
function EditionCoverage() {
  const read = useReadingEdition(useRoute().preview);
  const health = read.result && editionHealth(read.result);
  return (
    <Pending read={read}>
      {read.data && health && (
        <>
          <h3>{health.rows.length ? health.label : "本期精選"}</h3>
          <p>
            精選 {read.data.highlights.length} 則，延伸閱讀 {read.data.more_reports?.length ?? 0} 則。
            經濟日曆 {read.data.calendar.releases.length} 筆（{status(read.data.calendar.status)}）。
          </p>
          {!!health.rows.length && <>
            <small>列出本期主文與相關報導的採集頻道。時間為上次成功採集的台北時間，文章發布時間請見各篇署名。</small>
            <ul className={newsCss.channelList} aria-label="本期新聞來源">
              {health.rows.map(({ id, name, row, ok }) => (
                <li key={id} data-warn={!ok}>
                  <span>{name}</span>
                  <strong>{row && (row.status === "healthy" && !ok ? status(row.freshness_status) : status(row.status))}</strong>
                  {row?.last_success_at ? <time dateTime={row.last_success_at}>{shortTime(row.last_success_at)}</time> : <span>未取得</span>}
                </li>
              ))}
            </ul>
          </>}
        </>
      )}
    </Pending>
  );
}

export function DataPanel() {
  const { issues, p } = useRoute();
  const scope = useScope();
  const domain = scope.domain;
  const fresh = useRead<State & { domains?: Record<string, State> }>("freshness", {});
  const brief = useRead<Brief>("brief", isEdition(p) ? null : { ...scope, limit: 12 });
  return (
    <>
      {isEdition(p) && <EditionCoverage />}
      <h3>全站來源狀態</h3>
      <Pending read={fresh}>
        <Health result={fresh.result} full />
        <p>全域與領域數字表示來源健康，特定地區的覆蓋仍可能未知。</p>
        {Object.entries(fresh.data?.domains || {}).map(([id, result]) => (
          <article key={id}>
            <h3>{label(domains, id)}</h3>
            <Health result={result} />
          </article>
        ))}
      </Pending>
      {Object.keys(issues).length > 0 && (
        <>
          <h3>本頁讀取問題</h3>
          {Object.entries(issues).map(([id, message]) => (
            <p key={id}>{message}</p>
          ))}
        </>
      )}
      {!isEdition(p) && <h3>摘要與缺口</h3>}
      <Pending read={brief}>
        <Gaps brief={brief.data} />
        <Health result={brief.result} />
        {brief.data?.source_health && (
          <p>
            可用來源 {brief.data.source_health.usable} / {brief.data.source_health.total}
          </p>
        )}
      </Pending>
      {domain && <Sources domain={domain} />}
      <p>來源數反映可查證範圍。資料逾期時保留原始時間，未觀測到紀錄也無法證明事件沒有發生。</p>
    </>
  );
}
export function Search() {
  const { p, go } = useRoute(),
    q = p.query?.trim();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  const search = useRead<{ events: Article[]; stories: Article[]; documents: Article[] }>(
    "search",
    q ? { q, limit: 20 } : null,
  );
  const companies = useRead<Company[]>("companies", q ? { q, limit: 8 } : null);
  return (
    <>
      <form
        className="tools"
        onSubmit={(e) => {
          e.preventDefault();
          const query = input.current!.value.trim();
          if (query.length >= 2) go({ query });
        }}
      >
        <input
          type="search"
          ref={input}
          key={q}
          defaultValue={q}
          placeholder="輸入至少兩個字"
          minLength={2}
          maxLength={200}
          required
          aria-label="搜尋關鍵字"
        />
        <button>查詢</button>
      </form>
      {q && (
        <>
          <h3>公司</h3>
          <Pending read={companies}>
            {companies.data?.map((c) => (
              <div key={c.id}>
                <CompanyLink item={c} />
              </div>
            ))}
            {!companies.data?.length && <p>查無符合公司</p>}
          </Pending>
          <Pending read={search}>
            <h3>事件 · {search.data?.events.length}</h3>
            {search.data?.events.map((x) => (
              <Row key={x.id} item={x} />
            ))}
            <h3>聚合報導 · {search.data?.stories.length}</h3>
            {search.data?.stories.map((x) => (
              <Row key={x.id} item={x} story />
            ))}
            <h3>來源文件 · {search.data?.documents.length}</h3>
            {search.data?.documents.map((x) => (
              <DocumentRow key={x.id} item={x} />
            ))}
          </Pending>
        </>
      )}
    </>
  );
}
export function Detail() {
  const { p } = useRoute(),
    story = p.detail === "story";
  const read = useRead<Article>(p.detail, { id: p.id });
  const x = read.data,
    g = x?.geography;
  const docs = x?.evidence || x?.documents || [];
  const locations = (values?: { label?: string; country_code?: string }[]) =>
    values?.map((v) => v.label || v.country_code).join("、") || "未提供";
  return (
    <Pending read={read}>
      {x && (
        <>
          <Visual item={x.representative_media ? x : docs[0] || x} />
          <h2>{x.title || x.canonical_title}</h2>
          {!story && isEdition(p) && (!p.view || p.view === "home") && <EditionContext article={x} />}
          <p>{x.summary || docs[0]?.summary}</p>
          {story ? (
            <>
              <p>
                {status(x.status)} · 聚類 {x.cluster_method} {x.cluster_version}
              </p>
              <p>
                首次 {time(x.first_seen_at)} · 最後 {time(x.last_seen_at)}
              </p>
            </>
          ) : (
            <>
              <p>
                {label(domains, x.primary_domain)} · {status(x.verification_status)} · 事件等級{" "}
                {status(x.event_severity)}
              </p>
              <p>
                <Stamp title="事件" value={x.occurred_at} /> · <Stamp title="更新" value={x.last_updated_at} />
              </p>
              <p>
                地理範圍 {x.location?.label || x.geo_scope || "未提供"} · 事件所在地{" "}
                {locations(g?.event_locations)} · 主體所在地 {locations(g?.subject_locations)}
              </p>
              <p>
                影響國家 {g?.affected_countries?.join("、") || "未提供"} · 來源國家{" "}
                {g?.source_countries?.join("、") || "未提供"}
              </p>
              <LinkOut url={x.representative_url} />
            </>
          )}
          <Health result={read.result} />
          <h3>
            獨立來源 {x.independent_source_count ?? "—"} · 文件{" "}
            {x.evidence_count ?? x.document_count ?? docs.length}
          </h3>
          {docs.length ? docs.map((d) => <DocumentRow key={d.id} item={d} />) : <p>此次回應未附證據文件</p>}
        </>
      )}
    </Pending>
  );
}
