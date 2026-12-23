import { useState } from "react";
import { useRead, useRoute, Pending, More } from "./client";
import {
  domains,
  lenses,
  feeds,
  type State,
  periods,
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
  Visual,
  LinkOut,
  label,
  time,
  status,
  Stamp,
} from "./common";
import { Lane, Lookup, Directory, MarketBrief } from "./Companies";
import MapPage from "./Map";
import { Newsroom, EditionContext } from "./Newsroom";
import { useReadingEdition } from "./reader";
import { editionHealth, shortTime } from "./edition";
import newsCss from "./newsroom.module.css";

function useScope() {
  const { p } = useRoute();
  const home = !p.view || p.view === "home";
  const start = home && !p.country && !p.presentation;
  return {
    presentation: p.presentation || (start ? "taiwan_us_focus" : "global"),
    domain: p.domain || (p.view === "domain" ? "finance" : undefined),
    country: p.view === "macro" ? undefined : p.country || undefined,
    region_match: p.region_match || (start ? "related" : "direct"),
    domain_match: p.domain_match || "primary",
  };
}
function eventRange(p: Params) {
  return Object.hasOwn(periods, p.range) ? p.range : p.view === "map" ? "live" : "all";
}
function Filters({ registry }: { registry?: Domain[] }) {
  const { p, go } = useRoute(),
    scope = useScope();
  const event = p.view === "map" || p.view === "domain" || p.mode === "events";
  const range = eventRange(p);
  const options = registry
    ? Object.fromEntries(registry.filter((d) => d.active !== false).map((d) => [d.id, d.label_zh_hant]))
    : domains;
  function set(changes: Params) {
    go({
      view: p.view === "map" ? "map" : "news",
      mode: event ? "events" : "",
      presentation: scope.presentation,
      domain: scope.domain || "",
      region_match: scope.region_match,
      domain_match: scope.domain_match,
      range,
      selected: "",
      ...changes,
    });
  }
  const advanced = [
    [scope.country, "國家 " + scope.country, { country: "" }],
    [scope.region_match === "related", "含相關新聞", { region_match: "direct" }],
    [scope.domain_match === "any", "含次分類", { domain_match: "primary" }],
    [p.feed && !event, label(feeds, p.feed), { feed: "" }],
  ] as const;
  return (
    <div className="explore">
      <div className="filters">
        <Tabs
          title="新聞類型"
          items={{ reports: "報導", events: "事件" }}
          value={event ? "events" : "reports"}
          onChange={(mode) => set({ view: "news", mode, selected: p.selected })}
        />
        <Tabs
          title="地區視角"
          items={lenses}
          value={scope.presentation}
          onChange={(presentation) => set({ presentation })}
        />
        <Options
          title="主題"
          items={{ "": "全部主題", ...options }}
          value={scope.domain || ""}
          onChange={(domain) => set({ domain })}
        />
      </div>
      <div className="tools">
        {event && (
          <>
            <Tabs
              title="事件檢視"
              items={{ news: "清單", map: "地圖" }}
              value={p.view === "map" ? "map" : "news"}
              onChange={(view) => set({ view, selected: p.selected })}
            />
            <Tabs
              title="事件時間窗"
              value={range}
              items={{ live: "最新 6 小時", "24h": "24 小時", "7d": "7 天", "30d": "30 天", all: "全部" }}
              onChange={(range) => set({ range })}
            />
          </>
        )}
        <details>
          <summary>進階篩選</summary>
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
              onChange={(country) => set({ country })}
            />
            <Options
              title="地區"
              items={{ direct: "當地新聞", related: "相關新聞" }}
              value={scope.region_match}
              onChange={(region_match) => set({ region_match })}
            />
            <Options
              title="分類"
              items={{ primary: "主要領域", any: "含次分類" }}
              value={scope.domain_match}
              onChange={(domain_match) => set({ domain_match })}
            />
            {!event && (
              <Options
                title="獨立頻道"
                items={{ "": "自動", ...feeds }}
                value={p.feed || ""}
                onChange={(feed) => set({ feed })}
              />
            )}
          </div>
        </details>
        {advanced.map(([active, name, changes]) =>
          active ? (
            <button key={name} onClick={() => set(changes as Params)}>
              {name} ×
            </button>
          ) : null,
        )}
        {scope.domain && (
          <button onClick={() => set({ domain: "" })}>{label(options, scope.domain)} ×</button>
        )}
        {scope.presentation !== "global" && (
          <button onClick={() => set({ presentation: "global" })}>
            {label(lenses, scope.presentation)} ×
          </button>
        )}
        <button
          className="text"
          onClick={() =>
            go({ view: p.view === "map" ? "map" : "news", mode: event ? "events" : "", range: "all" }, true)
          }
        >
          清除篩選
        </button>
      </div>
    </div>
  );
}
export function Explorer() {
  const { p, epoch } = useRoute();
  const scope = useScope();
  const registry = useRead<Domain[]>("domains");
  const domain = registry.data?.find((d) => d.id === scope.domain && d.active !== false);
  const h = periods[eventRange(p) as keyof typeof periods];
  const from = h ? new Date(epoch - h * 3600000).toISOString() : undefined;
  return (
    <>
      <Filters registry={registry.data} />
      <Pending read={registry} />
      {p.view === "map" || p.view === "domain" || p.mode === "events" ? (
        <div className={p.view === "map" ? "" : "columns"}>
          <MapPage
            args={{ ...scope, from }}
            title={domain?.label_zh_hant}
            description={domain?.description}
          />
          {p.view !== "map" && (
            <aside>
              {scope.domain === "finance" && <Finance />}
              {scope.domain ? (
                <Sources domain={scope.domain} />
              ) : (
                <section>
                  <h2>查證範圍</h2>選擇主題可查看該領域的來源與缺口。
                </section>
              )}
            </aside>
          )}
        </div>
      ) : (
        <Reports />
      )}
    </>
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
  const { p, go } = useRoute(),
    scope = useScope();
  const source = p.feed || (scope.presentation === "us_focus" ? "fed-board-press" : "cna-finance");
  const read = useRead<Article[]>("documents", { source, limit: 8 });
  return (
    <section>
      <h2>市場消息</h2>
      <small>{label(feeds, source)} · 獨立頻道，不套用地區與主題。可在進階篩選切換。</small>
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
  return (
    (!p.view || p.view === "home") &&
    !p.presentation &&
    !p.country &&
    !p.domain &&
    !p.feed &&
    !p.region_match &&
    !p.domain_match
  );
}

export function Home() {
  return (
    <>
      <Newsroom />
      <MarketBrief />
    </>
  );
}

function Reports() {
  const { p } = useRoute();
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
                  {health.result.coverage?.expected_sources ?? "—"} · 資料產生{" "}
                  {time(health.result.generated_at)}
                </small>
              )}
            </Pending>
          </section>
          <section>
            <h2>最新報導</h2>
            {stories.data?.map((x) => (
              <Row item={x} key={x.id} story />
            ))}
            {stories.data?.length === 0 && <p>此範圍尚無聚合報導。</p>}
            <More read={stories} label="更多報導" />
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
          {(p.feed ||
            (!scope.country &&
              !scope.domain &&
              ["taiwan_us_focus", "us_focus", "taiwan_focus", "global"].includes(scope.presentation))) && (
            <Feed />
          )}
        </aside>
      </div>
      <Pending read={registry} />
      <details onToggle={(e) => expand(e.currentTarget.open)}>
        <summary>各領域快覽</summary>
        {expanded && (
          <div className="grid4">
            {registry.data
              ?.filter((x) => x.active !== false)
              .map((x) => (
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
                    {
                      view: "stocks",
                      market: selected[0],
                      tab: op === "companyNews" ? "news" : "disclosures",
                    },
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
          {!!health.rows.length && (
            <>
              <small>
                列出本期主文與相關報導的採集頻道。時間為上次成功採集的台北時間，文章發布時間請見各篇署名。
              </small>
              <ul className={newsCss.channelList} aria-label="本期新聞來源">
                {health.rows.map(({ id, name, row, ok }) => (
                  <li key={id} data-warn={!ok}>
                    <span>{name}</span>
                    <strong>
                      {row &&
                        (row.status === "healthy" && !ok ? status(row.freshness_status) : status(row.status))}
                    </strong>
                    {row?.last_success_at ? (
                      <time dateTime={row.last_success_at}>{shortTime(row.last_success_at)}</time>
                    ) : (
                      <span>未取得</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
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
  const { p } = useRoute(),
    q = p.query?.trim();
  const search = useRead<{ events: Article[]; stories: Article[]; documents: Article[] }>(
    "search",
    q && q.length >= 2 ? { q, limit: 20 } : null,
  );
  return (
    <>
      <Lookup global />
      <small>市場只限公司目錄。全站事件、報導及文件至少輸入兩字，每組最多 20 筆。</small>
      {q && (
        <>
          <Directory market={p.scopeMarket || ""} q={q} />
          {q.length >= 2 && (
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
          )}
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
  if (p.detail === "document")
    return (
      <Pending read={read}>
        {x && (
          <>
            <DocumentRow item={x} />
            <p>來源頻道　{x.source_name || x.source_id || x.source_attribution}</p>
            <p>收錄　{time(x.observed_at)}</p>
            <LinkOut url={x.canonical_url} />
          </>
        )}
      </Pending>
    );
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
                <Stamp title="事件" value={x.occurred_at} /> ·{" "}
                <Stamp title="更新" value={x.last_updated_at} />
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
