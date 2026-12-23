import {
  domains,
  markets,
  feeds,
  groups,
  type Article,
  type Company,
  type Envelope,
  type Newsroom,
  type Args,
} from "./contracts";
const stories = [
  [
    "technology",
    "TW",
    "霧港啟用海底光纜監測站，首次公開沿岸訊號紀錄",
    "研究船完成三段海域的訊號測量。研究團隊將比對潮汐與施工日誌，釐清訊號變化的成因。",
    "霧港",
    121.6,
    25.1,
  ],
  [
    "finance",
    "US",
    "北岬港公布新一季航線與運費表",
    "新增兩班跨洋航線，公告列出各類貨物的計費方式與生效日期。",
    "北岬",
    -122.4,
    37.7,
  ],
  [
    "politics",
    "JP",
    "太平洋三港簽署航運協議，明年試辦船舶通關資料互認",
    "首批試辦涵蓋三條貨運航線。各港將按月公布通關時間與運量。",
    "松浦",
    139.7,
    35.7,
  ],
  [
    "hazards",
    "TW",
    "山區短時降雨，青溪步道封閉巡檢",
    "管理處將在完成邊坡巡檢後公布開放時間。",
    "青溪",
    121.3,
    23.7,
  ],
  [
    "technology",
    "US",
    "海洋研究所釋出低耗電浮標設計",
    "浮標改用近岸中繼站，第一批設備將進入耐候測試。",
    "西岸",
    -123,
    45,
  ],
  ["finance", "TW", "白沙物流公布港區倉儲使用率", "冷鏈倉儲需求增加，常溫倉儲使用率持平。", "白沙", 120.3, 22.6],
  [
    "politics",
    "US",
    "沿岸各國展開新一輪海事安全協商",
    "各方將討論國際航道的通報機制與海上救援分工。",
    "東岸",
    -74,
    40.7,
  ],
  ["hazards", "JP", "離島海域發布長浪提醒", "渡輪班次依港務單位現場評估調整。", "近海", 130, 32],
  ["technology", "FR", "跨國觀測網採用新資料標準", "各站將分批更換通訊設備並保留舊格式。", "歐洲", 2.35, 48.85],
  ["finance", "AU", "遠洋航線恢復夏季班表", "港口公布最新靠泊時刻。", "南港", 151, -34],
  ["politics", "TW", "區域海運論壇公告跨境航運新議程", "會議將討論區域救難合作與船員訓練。", "未定位", undefined, undefined],
] as const;
const at = (i: number) => new Date(Date.UTC(2026, 11, 15, 1, 40 - i * 17)).toISOString();
const articles: Article[] = stories.map(([domain, country, title, summary, place, longitude, latitude], i) => ({
  id: "demo-" + i,
  title,
  summary,
  primary_domain: domain,
  occurred_at: at(i + 1),
  last_updated_at: at(i),
  representative_source: "海岸觀測通信",
  independent_source_count: 1,
  evidence_count: 1,
  verification_status: i % 2 ? "single_source" : "official_confirmed",
  event_severity: i === 3 ? "high" : "low",
  geography: {
    event_locations: [{ label: place, country_code: country }],
    subject_locations: [{ country_code: country }],
    affected_countries: [country],
    source_countries: [country],
  },
  location: { label: place, country_code: country, longitude, latitude },
}));
const headlines: Newsroom["highlights"] = [0, 1, 2, 4, 5, 6, 8, 9, 10].map((i) => ({
    ...articles[i],
    title: stories[i][2],
    desk: i % 4 === 0 ? "technology" : i % 4 === 1 ? "finance" : "world",
    source_id: "coast",
    summary_zh: { text: stories[i][3], method: i === 1 ? "local_model" : "publisher", source_ids: ["coast"] },
    related_reports: i === 0 ? [{
      title: "沿岸訊號首度開放，霧港光纜監測站開始運作",
      source_id: "harbour", representative_source: "霧港通訊", event_id: articles[i].id, published_at: at(2),
    }] : [],
  }));
const edition: Newsroom = {
  highlights: headlines.slice(0, 6),
  more_reports: headlines.slice(6),
  edition_sources: [
    { source_id: "coast", status: "healthy", freshness_status: "current", last_success_at: at(0) },
    { source_id: "harbour", status: "degraded", freshness_status: "stale", last_success_at: at(95) },
  ],
  calendar: {
    status: "current",
    releases: [
      {
        id: "cpi-release", release_group: "cpi", country_code: "US", reference_period: "2026-11",
        status: "released", scheduled_at: at(1), first_observed_at: at(0), acquisition_status: "complete",
        indicator_id: "US_CPI_HEADLINE_YOY", actual: 2.4, value_suffix: "%",
      },
      {
        id: "tw_cbc-next", release_group: "tw_cbc", country_code: "TW", reference_period: "2026-12-17",
        status: "scheduled", scheduled_date: "2026-12-17", acquisition_status: "missing",
        indicator_id: "TW_CBC_DISCOUNT_RATE", actual: null, value_suffix: null,
      },
      {
        id: "pce-next", release_group: "pce", country_code: "US", reference_period: "2026-11",
        status: "scheduled", scheduled_at: "2026-12-18T13:30:00.000Z", acquisition_status: "missing",
        indicator_id: "US_PCE_HEADLINE_YOY", actual: null, value_suffix: null,
      },
    ],
  },
};
const companies: Company[] = markets.flatMap((exchange, n) =>
  Array.from({ length: 16 }, (_, i) => ({
    id: exchange + i,
    canonical_name: ["霧港光電", "白沙物流", "青溪能源", "松浦船舶"][i % 4] + (i < 4 ? "" : " " + i),
    securities: [{ exchange, ticker: n < 2 ? String(9000 + i) : "LAB" + i }],
    entity_context: { method: "content_identity_match", confidence: 0.91 },
  })),
);
const doc = (x: Article, i: number) => ({
  id: "doc-" + i+"-"+x.id,
  title: x.title,
  summary: x.summary,
  published_at: at(i),
  source_attribution: "示例研究室",
  publisher: "沿岸日報",
  canonical_url: "https://example.org/",
  authority_class: "official",
});
const story = (x: Article) => ({
  ...x,
  canonical_title: x.title,
  status: "active",
  document_count: 1,
  first_seen_at: x.occurred_at,
  last_seen_at: x.last_updated_at,
  cluster_method: "示例主題",
  cluster_version: "1",
});
const health = {
  freshness: { status: "current", data_as_of: at(0) },
  coverage: {
    status: "partial",
    expected_sources: 5,
    successful_sources: 4,
    failed_sources: 1,
    disabled_sources: 0,
  },
};
export function example(name: string, a: Args): Envelope<unknown> {
  const base = { ...health, generated_at: at(0) };
  const wrap = (data: unknown) => ({ ...base, data });
  const page = (rows: unknown[]) => {
    const start = Number(a.cursor || 0),
      end = start + Number(a.limit || 20);
    return {
      ...wrap(rows.slice(start, end)),
      pagination: { next_cursor: end < rows.length ? String(end) : null },
    };
  };
  const q = String(a.q || "").toLowerCase();
  const includes = (x?: string) => x?.toLowerCase().includes(q);
  const region = (
    {
      taiwan_us_focus: ["TW", "US"],
      us_focus: ["US"],
      taiwan_focus: ["TW"],
      japan_focus: ["JP"],
      east_asia: ["TW", "JP"],
    } as Record<string, string[]>
  )[String(a.presentation)];
  const rows = articles.filter(
    (x) =>
      (!a.domain || x.primary_domain === a.domain) &&
      (!a.country || a.country === x.location?.country_code) &&
      (!region || region.includes(x.location?.country_code || "")),
  );
  const list = companies.filter(
    (x) =>
      (!a.market || a.market === x.securities![0].exchange) &&
      (includes(x.canonical_name) || includes(x.securities![0].ticker)),
  );
  const entity = companies.find((c) =>
    c.securities?.some((s) => s.exchange === a.exchange && s.ticker === a.symbol),
  );
  if (a.exchange && !entity) throw Error("OLA_MISSING");
  switch (name) {
    case "domains":
      return wrap(
        Object.entries(domains).map(([id, v]) => ({
          id,
          label_zh_hant: v,
          description: "追蹤" + v + "事件與來源紀錄。",
        })),
      );
    case "freshness":
      return {
        ...wrap({ domains: Object.fromEntries(Object.keys(domains).map((k) => [k, health])) }),
        warnings: ["部分示例來源未回應"],
      };
    case "sources":
      return wrap(
        ["沿岸日報", "海岸觀測通信", "港務中心", "海洋研究所", "海事站"].map((name, i) => ({
          id: String(i),
          name,
          attribution: name,
          authority_class: i < 2 ? "媒體" : "官方",
          health: { status: i === 4 ? "failed" : "healthy", last_success_at: at(i) },
        })),
      );
    case "newsroom":
      return { ...wrap(edition), profile: "personal_newsroom_v1" };
    case "brief":
      return wrap({
        highlights: rows,
        selection: {
          selected_count: rows.length,
          requested_count: 12,
          coverage_gaps: ["qualified_event_shortfall"],
        },
      });
    case "events":
      return page(rows);
    case "stories":
      return page(rows.map(story));
    case "event":
    case "story": {
      const x = articles.find((x) => x.id === a.id);
      if (!x) throw Error("OLA_MISSING");
      return wrap(name === "event" ? { ...x, evidence: [doc(x, 0)] } : { ...story(x), documents: [doc(x, 0)] });
    }
    case "search": {
      const found = articles.filter((x) => includes(x.title) || includes(x.summary));
      return wrap({ events: found, stories: found.map(story), documents: found.map(doc) });
    }
    case "document": {
      const [kind,companyId,position]=String(a.id).split(":");
      const security=companies.find(c=>c.id===companyId)?.securities?.[0];
      if(security&&["companyNews","stockNews","disclosures"].includes(kind)){
        const result=example(kind,{exchange:security.exchange,symbol:security.ticker,limit:24});
        const row=(result.data as Article[])[Number(position)];
        if(row?.id===a.id)return wrap(row);
      }
      const match=articles.find(x=>String(a.id).endsWith("-"+x.id));
      if(match)return wrap(doc(match,Number(String(a.id).split("-")[1])));
      throw Error("OLA_MISSING");
    }
    case "documents":
      return page(
        rows.map((x, i) => ({
          ...doc(x, i),
          source_attribution: "模擬頻道 · " + feeds[a.source as keyof typeof feeds],
        })),
      );
    case "companies":
      return page(list);
    case "stock":
      return wrap({
        entity: {
          ...entity,
          country_code: markets.indexOf(String(a.exchange)) < 2 ? "TW" : "US",
          entity_type: "company",
          aliases: [{ alias: entity!.canonical_name, language: "zh", method: "示例" }],
          identifiers: [
            { authority: a.exchange, namespace: "ticker", value: a.symbol, method: "示例", status: "active" },
          ],
        },
        master_snapshot: { status: "complete", source_id: "合成主檔", snapshot_complete: true },
        relations: [
          {
            from: entity,
            to: { canonical_name: a.symbol },
            relation_type: "listed_as",
            method: "示例",
            confidence: 1,
          },
        ],
        summary: { event_count: 2, document_count: 2 },
        latest_events: rows.slice(0, 2),
        latest_documents: rows.slice(0, 2).map(doc),
      });
    case "stockNews":
    case "companyNews":
    case "disclosures":
      return page(
        Array.from({ length: 24 }, (_, i) => {
          const company =
            entity || companies.filter((c) => (a.markets as string[]).includes(c.securities![0].exchange))[i % 4];
          return {
            ...doc(rows[i % rows.length], i),
            id:name+":"+company.id+":"+i,
            title:
              company.canonical_name +
              " · " +
              (name === "disclosures" ? "營運資訊公告 第 " + (24 - i) + " 期" : rows[i % rows.length].title),
            companies: [company],
          };
        }),
      );
    default: {
      const group = String(a.group || a.id || a.indicator_id).split("-")[0];
      const series = { ...groups.TW, ...groups.US };
      if (!Object.hasOwn(series, group)) throw Error("OLA_MISSING");
      const indicator = {
        id: group + "-index",
        name: series[group as keyof typeof series],
        release_group: group,
        unit: "percent",
        transformation: "yoy",
        seasonal_adjustment: "NSA",
      };
      const observation = (n: number) => ({
        ...indicator,
        reference_period: "2026-" + (11 - n),
        indicator_id: indicator.id,
        actual: 2.4 - n / 10,
        previous: 2.1,
        revised_previous: 2.2,
        fetched_at: at(n),
        revision_number: 1,
        source_url: "https://example.org/",
      });
      const release = {
        id: group + "-release",
        reference_period: "2026-11",
        release_group: group,
        scheduled_at: at(1),
        status: "released",
        acquisition_status: "complete",
        first_observed_at: at(0),
        observations: [observation(0)],
        artifacts: [{ artifact_type: "statement", source_url: "https://example.org/" }],
        policy_decision:
          group === "fomc"
            ? { decision_type: "hold", target_lower: 2, target_upper: 2.25 }
            : group === "tw_cbc"
              ? { discount_rate: 2, secured_rate: 2.375, short_rate: 4.25 }
              : undefined,
      };
      const future = edition.calendar.releases.find(
        (r) => r.status === "scheduled" && r.release_group === group,
      );
      const next = future && { ...future, observations: [] };
      return {
        ...wrap(
          name === "calendar"
            ? next ? [release, next] : [release]
            : name === "indicators"
              ? [indicator]
              : name === "release"
                ? next && a.id === next.id ? next : release
                : [
                    observation(0),
                    ...(a.history ? [{ ...observation(0), actual: 2.3, revision_number: 0 }] : []),
                    observation(1),
                  ],
        ),
        coverage: {
          status: "current",
          groups: [{ group, expected_release_id: release.id }],
          sources: [{ source_id: "合成資料庫", status: "healthy", last_success_at: at(0) }],
        },
      };
    }
  }
}
