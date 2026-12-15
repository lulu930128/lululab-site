export const domains = { politics: "政治", technology: "科技", finance: "金融", hazards: "災害" };
export const lenses = {
  taiwan_us_focus: "台美",
  us_focus: "美國",
  global: "全球",
  east_asia: "東亞",
  taiwan_focus: "台灣",
  japan_focus: "日本",
};
export const markets = ["TWSE", "TPEX", "NASDAQ", "NYSE"];
export const groups = {
  US: {
    cpi: "CPI 消費者物價",
    ppi: "PPI 生產者物價",
    pce: "PCE 個人所得與消費",
    employment: "就業與薪資",
    gdp: "GDP 國內生產毛額",
    claims: "失業保險申請",
    fomc: "FOMC 利率決議",
  },
  TW: { tw_prices: "消費者與生產者物價", tw_gdp: "國內生產毛額", tw_cbc: "央行利率決議" },
};
export const feeds = {
  "cna-finance": "中央社財經",
  "bbc-business": "BBC 商業",
  "fed-board-press": "聯準會官方發布",
  "fed-board-speeches": "聯準會演講",
  "twse-material-info": "上市公司公告",
  "tpex-material-info": "上櫃公司公告",
  "apple-newsroom": "Apple 公司消息",
  "nvidia-newsroom": "NVIDIA 公司消息",
};
export const periods = { live: 6, "24h": 24, "7d": 168, "30d": 720, all: 0 };
export function safeLink(value, media = false) {
  try {
    const u = new URL(value),
      h = u.hostname.toLowerCase().replace(/\.$/, "");
    if (
      !["http:", "https:"].includes(u.protocol) ||
      u.username ||
      u.password ||
      !h ||
      /(^|\.)(local|localhost)$|:|^[\d.]+$/.test(h)
    )
      return;
    if (media && u.protocol !== "https:") return;
    return u.href;
  } catch {
    return;
  }
}
