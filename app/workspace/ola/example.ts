import {
  domains,
  markets,
  feeds,
  groups,
  type Article,
  type Company,
  type Envelope,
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
    "松浦市議會通過港區改建首期預算",
    "本期先進行防波堤評估，後續工程需另行審議。",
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
    "沿岸城市開放新航道規劃公聽會登記",
    "居民可在線上提交意見，會議紀錄將於會後公開。",
    "東岸",
    -74,
    40.7,
  ],
  ["hazards", "JP", "離島海域發布長浪提醒", "渡輪班次依港務單位現場評估調整。", "近海", 130, 32],
  ["technology", "FR", "跨國觀測網採用新資料標準", "各站將分批更換通訊設備並保留舊格式。", "歐洲", 2.35, 48.85],
  ["finance", "AU", "遠洋航線恢復夏季班表", "港口公布最新靠泊時刻。", "南港", 151, -34],
  ["politics", "TW", "沿海自治會公告下季議程", "下一次會議將討論公共運輸與用地。", "未定位", undefined, undefined],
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
const companies: Company[] = markets.flatMap((exchange, n) =>
  Array.from({ length: 16 }, (_, i) => ({
    id: exchange + i,
    canonical_name: ["霧港光電", "白沙物流", "青溪能源", "松浦船舶"][i % 4] + (i < 4 ? "" : " " + i),
    securities: [{ exchange, ticker: n < 2 ? String(9000 + i) : "LAB" + i }],
    entity_context: { method: "content_identity_match", confidence: 0.91 },
  })),
);
const doc = (x: Article, i: number) => ({
  id: "doc-" + i,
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
      return {
        ...wrap(
          name === "calendar"
            ? [release]
            : name === "indicators"
              ? [indicator]
              : name === "release"
                ? release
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
