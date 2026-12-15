import type { Bar, Data, Span, Frame } from "./client";

// Synthetic illustrations only. No export or capture of a real watchlist.
const source = "示例";
const time = "2025-06-06T13:30:00+08:00";
const rows = [
  ["2330", "台積電", 1035, 1.47], ["2454", "聯發科", 1310, -1.5], ["2317", "鴻海", 172, .58],
  ["2308", "台達電", 406, -1.22], ["2303", "聯電", 48, 0], ["0050", "元大台灣50", 51, .99],
  ["2881", "富邦金", 89, 1.14], ["2891", "中信金", 36, -.55], ["2603", "長榮", 212, 1.92],
  ["2618", "長榮航", 39, -1.27], ["1216", "統一", 83, .61], ["1301", "台塑", 44, 0],
] as const;
export const entries = rows.map(([stock_id, stock_name, price, change_pct]) =>
  ({ stock_id, stock_name, price, change_pct, market: "TWSE", source, as_of: time }));
const round = (x: number) => Math.round(x * 100) / 100;
function series(price: number, span: Span | undefined, count: number, seed: number): Bar[] {
  const bars: Bar[] = [];
  const date = new Date(time);
  let close = price;
  for (let n = 0; n < count; n++) {
    const amp = price * (span ? .013 : .002);
    const open = round(close + amp * (Math.sin(n * 189.27 + seed) * 1.3 + Math.cos(n * .34) * .6 - .105));
    const volume = Math.round((400 + Math.abs(Math.cos(n * 743.31)) * 1500 + (n % 13 ? 0 : 2200)) * 1000);
    const stamp = date.toISOString();
    bars.unshift({ time: stamp, event: stamp, source, open, close, price: close, volume, unit: "股",
      high: round(Math.max(open, close) + amp * .5), low: round(Math.min(open, close) - amp * .6),
      ma: { ma5: round(close + amp * Math.sin(n)), ma20: round(price * (1 - n * .001) + amp * Math.sin(n / 9)),
        ma60: round(price * (.973 - n * .001)) }, rsi: { rsi14: round(55 + Math.cos(n / 7) * 26) },
      macd: { macd: Math.sin(n / 8) * amp, signal: Math.sin(n / 8 + .6) * amp, histogram: Math.cos(n / 8) * -amp * .5 },
      kd: { k9: round(50 + Math.sin(n / 5) * 40), d9: round(50 + Math.sin(n / 5 + .6) * 32) } });
    close = open;
    if (!span) date.setUTCMinutes(date.getUTCMinutes() - 1);
    else if (span === "1mo") date.setUTCMonth(date.getUTCMonth() - 1);
    else do { date.setUTCDate(date.getUTCDate() - (span === "1w" ? 7 : 1)); } while ([0, 6].includes(date.getUTCDay()));
  }
  return bars;
}

export function example<K extends keyof Data>(op: K, args: { symbol?: string; keyword?: string; group?: number; interval?: Span; limit?: number; frame?: Frame; mode?: string; live?: boolean; candidate?:number }, sample?: Data["watchlist"]): Data[K] {
  const i = entries.findIndex(r => r.stock_id === args.symbol);
  const item = entries[i] ?? entries[0];
  const p = item.price, prev = round(p / (1 + item.change_pct / 100));
  const levels = (side: number) => Array.from({ length: 5 }, (_, n) => ({
    level: n + 1, price: round(p + side * (n + 1) * (p >= 1000 ? 5 : .1)), size_lots: 23 + ((n + 7) * (117 + side * 71) + i * 5) % 300,
  }));
  const group = args.group ?? 1;
  const universe = sample?.items ?? [entries, entries.slice(0,5), entries.slice(6,8), entries.slice(8)][group-1] ?? [];
  const day = time.slice(0,10);
  const frame = args.frame === "today" ? "daily" : args.frame ?? "daily";
  const spread = frame === "monthly" ? .09 : frame === "weekly" ? .06 : .035;
  const zones = [-2,-1,1,2].map((n,j) => {
    const anchor = round(p*(1+n*spread));
    return {zone_id:String(j),tier_label:(n<0?"S":"R")+Math.abs(n),side:n<0?"downside":"upside",
      lower_bound:round(anchor-p*.006),upper_bound:round(anchor+p*.006),anchor_price:anchor,
      evidence_lower_bound:anchor,evidence_upper_bound:anchor,evidence_ids:[String(j)],
      primary_label:["前低","均線交會","區間上緣","前高"][j],strength:"示例",confidence:"示例",timeframes:[frame],
      geometry_status:"ready",scanner_eligible:false,scanner_reason_codes:["僅供操作練習"]};
  });
  const data = {
    radar:{trade_date:day,calculated_at:time,snapshot_date:day,is_current:false,engine:"示例",
      requested_stock_count:universe.length,stale_stock_count:0,no_data_count:0,error_count:0,
      items:universe.filter((v,j)=>["action","all",undefined].includes(args.mode) || (j+String(args.mode).length)%3!==1)
        .map((v,j)=>({...v,rank:j+1,priority_score:86-j*4,close:v.price ?? null,bucket:String(j%3),
          bucket_label:["量價變化","趨勢觀察","波動風險"][j%3],trade_date:day,
          reason:["成交量高於近期均量","價格接近區間上緣","日內振幅擴大"][j%3],technical_notes:["示例資料，未執行真實掃描"],
          matched_signal_labels:[j%2?"均線":"成交量"]}))},
    history:{items:[{snapshot_date:day,selected_count:3}]},
    outcomes:{status:"示例",snapshot_date:day,finalized_count:2,pending_count:1,summary_state_counts:{"已觀察":2},pending_reason_counts:{"尚未到期":1}},
    map:{generated_at:time,status:"示例",decision_usable:false,structure_input_usable:false,structure_timeframe:frame,
      evidence_timeframes:[frame],missing:[],warnings:[],limitations:["示例區間及假設價格僅用於展示操作。"],
      reference:{price:p,trade_date:day,authority:"示例"},technical:{headline:"區間觀察示例",summary:"點選區間查看組成價位。"},
      axis:{lower_bound:round(p*(1-3*spread)),upper_bound:round(p*(1+3*spread)),is_legal_limit:false,ticks:[]},
      zones,markers:[{label:"參考",price:p,finalization:"示例",decision_usable:false}],
      levels:zones.map(z=>({evidence_id:z.zone_id,label:z.primary_label,price:z.anchor_price,timeframe:frame,research_usable:false,evidence_state:"示例"})),
      changes:[{key:"1",label:"區間上緣",threshold_price:zones[2].anchor_price,relation:"observe",result_summary:"示例觀察點",decision_usable:false}],
      candidate:{candidate_close:args.candidate,projections:[]}},
    indices: { items: ["加權", "櫃買"].map((name, j) => ({ name, id: name, selected_value: j ? 248.35 : 22114.62,
      selected_change: j ? -1.05 : 186.52, selected_change_pct: j ? -.42 : .85, selected_source: source, selected_event_time: time })) },
    breadth: { phase: source, trade_date: time.slice(0, 10), items: ["TWSE", "TPEX"].map((market, j) => ({
      market, status: source, advance: j ? 301 : 592, decline: j ? 382 : 314, unchanged: 62, unknown: 5,
      coverage: j ? 745 : 968, universe: j ? 750 : 973, source, as_of: time })) },
    watchlist: sample ?? { groups: ["全部示例", "電子", "金融", "傳產與運輸"].map((group_name, j) => ({ group_name, group_id: j + 1 })),
      selection: { group_id: group, truncated: false }, items: [entries, entries.slice(0, 5), entries.slice(6, 8), entries.slice(8)][group - 1] },
    search: { items: entries.filter(e => (e.stock_id + e.stock_name).includes(args.keyword ?? "")) },
    quote: { ...item, headline_price: p, headline_change: round(p - prev), headline_change_pct: item.change_pct,
      headline_event_time: time, headline_source: source, snapshot_time: time, headline_reference_price: prev,
      ohlc: { open: prev, high: round(Math.max(p, prev) * 1.013), low: round(Math.min(p, prev) * .985) },
      bid: levels(-1), ask: levels(1), depth_available: true, depth_live_available: false, total_volume_lots: 24913 + i * 736,
      freshness: { status: source } },
    report: { title: item.stock_name + " · 範例解讀", status: source, summary: "比較價格與中長期均線的位置，再對照成交量與動能變化。以下為虛構的分析欄位。", generated_at: time,
      rows: [{ label: "價格位置", display_value: "區間內", description: "切換日、週、月線，觀察不同週期下的波動幅度。" },
        { label: "量能", display_value: "平穩", description: "從圖表下方切換成交量與技術指標，移動十字線逐筆查看。" }],
      levels: [{ label: "區間下緣", price: round(p * .94) }, { label: "區間上緣", price: round(p * 1.06) }] },
    chart: { get bars() { return series(p, args.interval, args.limit ?? 120, i); }, status: source },
    intraday: { get bars() { return series(p, undefined, 271, i); }, source, volume_unit: "股" },
  } satisfies Omit<Data,"job"|"recovery">;
  if (op === "job" || op === "recovery") throw Error("DENIED");
  return data[op as keyof typeof data] as Data[K];
}
