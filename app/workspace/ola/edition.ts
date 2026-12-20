import type { Desk, EditionRelease, Envelope, Headline, Newsroom } from "./contracts";

export const deskNames: Record<Desk, string> = { technology: "科技", finance: "市場", world: "國際" };

export function editionHealth({ data, freshness, coverage }: Envelope<Newsroom>) {
  const names = new Map<string, string>();
  for (const lead of [...data.highlights, ...(data.more_reports ?? [])]) {
    for (const report of [lead, ...(lead.related_reports ?? [])]) {
      const id = report.source_id;
      if (id) names.set(id, report.representative_source || report.source_attribution || id);
    }
  }
  const byId = new Map(data.edition_sources?.map(row => [row.source_id, row]));
  const rows = Array.from(names, ([id, name]) => {
    const row = byId.get(id);
    const ok = row?.status === "healthy" && row.freshness_status === "current" && !!row.last_success_at;
    return { id, name, row, ok };
  });
  if (rows.length && rows.every(item => item.row)) {
    const good = rows.filter(item => item.ok).length;
    return { label: `本期來源 ${good}/${rows.length} 正常`, warn: good < rows.length, rows };
  }
  const warn = coverage?.status !== "full" || freshness?.status !== "current";
  const label = freshness?.status === "stale" ? "全站部分來源逾期" : warn ? "全站來源不齊" : "全站來源狀態";
  return { label, warn, rows: [] };
}

// Filter the already authorized edition in this tab. Do not send the reader's
// text to a remote search endpoint, the history stack or persistent storage.
export function filterEdition(data: Newsroom, desk: string, text: string, latest: boolean) {
  const normalize = (value: string) => value.normalize("NFKC").toLowerCase();
  const words = normalize(text.trim()).split(/\s+/).filter(Boolean);
  const rows = [...data.highlights, ...(data.more_reports ?? [])].filter(item => {
    if (desk && item.desk !== desk) return false;
    if (!words.length) return true;
    const content = normalize([item.summary_zh?.text, ...[item, ...(item.related_reports ?? [])]
      .flatMap(r => [r.title, r.representative_source, r.source_attribution, r.credit_author])].join(" "));
    return words.every(word => content.includes(word));
  });
  const stamp = (r: Headline) => Date.parse(r.published_at || r.last_updated_at || "") || 0;
  return latest ? rows.sort((a,b) => stamp(b) - stamp(a)) : rows;
}

const clock = new Intl.DateTimeFormat("zh-TW", {
  timeZone: "Asia/Taipei",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function shortTime(value?: string | null) {
  const stamp = Date.parse(value || "");
  return Number.isFinite(stamp) ? clock.format(stamp) : "";
}

// Keep the measurement basis in the label even in the one-line workspace summary.
const indicators: Record<string, string> = {
  US_NFP_CHANGE: "非農就業變動",
  US_UNEMPLOYMENT_RATE: "失業率",
  US_INITIAL_CLAIMS: "初領失業救濟金",
  US_REAL_GDP_QOQ_ANNUALIZED: "實質 GDP 季增年率",
  US_PPI_FINAL_DEMAND_YOY: "PPI 年增率",
  US_CPI_HEADLINE_YOY: "CPI 年增率",
  US_PCE_HEADLINE_YOY: "PCE 物價年增率",
  US_FED_FUNDS_TARGET_UPPER: "聯邦基金利率上限",
  TW_CPI_YOY: "CPI 年增率",
  TW_GDP_YOY: "GDP 年增率",
  TW_CBC_DISCOUNT_RATE: "央行重貼現率",
};
export function releaseLabel(r: EditionRelease) {
  const name = indicators[r.indicator_id] || r.release_group.toUpperCase();
  return (r.country_code === "TW" ? "台灣" : "美國") + name;
}
export function releaseValue(r: EditionRelease) {
  if (r.status !== "released" || r.actual == null || !Number.isFinite(r.actual)) return "";
  return r.actual.toLocaleString("zh-TW", { maximumFractionDigits: 8 }) + (r.value_suffix || "");
}
export function releaseTime(r: EditionRelease) {
  return r.scheduled_date ? r.scheduled_date.slice(5).replace("-", "/") : shortTime(r.scheduled_at);
}
export function releaseRoute(r: EditionRelease): Record<string, string> {
  return { view: "macro", country: r.country_code, group: r.release_group, release: r.id, indicator: r.indicator_id };
}
