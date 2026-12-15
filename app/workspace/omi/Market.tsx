"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import WatchManager from "./WatchManager";
import { useWatch } from "./useWatch";
import { Job } from "./actions";
import Chart, { fmt, stamp } from "./Chart";
import { PriceMap, Radar } from "./Research";
import { useRead, type Data, type Entry, type Span, type Quote, type Result, type Value } from "./client";

function delta(v?: Value) {
  return <span className={Number(v) > 0 ? "rise" : Number(v) < 0 ? "fall" : ""}>{fmt(v,true)}{v != null && "%"}</span>;
}
function shortTime(value?: string) {
  return value ? stamp(value).slice(5) : "—";
}
function State({ read }: { read: Result<unknown> }) {
  if (read.error) return <small role="alert">{read.error}{!!read.data && " · 上次結果"}</small>;
  return read.busy ? <small role="status">讀取中…</small> : null;
}
function Notes({ list }: { list?: (string | undefined)[] }) {
  const items = [...new Set(list?.filter(Boolean))];
  return items.length ? <details className="om-notes"><summary>資料限制 {items.length}</summary>
    {items.map(w => <p key={w}>{w}</p>)}</details> : null;
}
function Tape({ preview }: { preview: boolean }) {
  const indices = useRead(preview,"indices",{});
  const breadth = useRead(preview,"breadth",{});
  return <section className="om-tape surface-porcelain" aria-label="台股市場總覽">
    <div className="om-day"><b>台股市場</b><small>{breadth.data?.trade_date} {breadth.data?.phase}</small>
      <State read={indices}/><State read={breadth}/>
      <Notes list={[...(indices.data?.warnings ?? []), ...(breadth.data?.warnings ?? []),
        ...indices.data?.items.flatMap(i => [i.error,...i.warnings ?? []]) ?? [],
        ...breadth.data?.items.flatMap(i => i.warnings ?? []) ?? []]}/>
    </div>
    {indices.data?.items.map(i => <div key={i.id}>
      <b>{i.name || i.id}　{fmt(i.selected_value)}</b> {delta(i.selected_change_pct)}
      <small>{fmt(i.selected_change,true)} · {shortTime(i.selected_event_time)} {i.freshness_status}</small>
      <small>{i.selected_source} {i.delivery_status} {i.coverage_status} {i.selected_finalization}</small>
      {i.error && <small role="alert">{i.error}</small>}
    </div>)}
    {breadth.data?.items.map(b => <div key={b.market}>
      <b>{b.market === "TWSE" ? "上市" : b.market === "TPEX" ? "上櫃" : b.market}</b>　
      <span className="rise">漲 {fmt(b.advance)}</span>　<span className="fall">跌 {fmt(b.decline)}</span>　平 {fmt(b.unchanged)}
      <small>未知 {fmt(b.unknown)} · 覆蓋 {fmt(b.coverage)}/{fmt(b.universe)} · {b.status} {b.provisional && "暫定"}</small>
      <small>{shortTime(b.as_of)} {b.source}</small>
    </div>)}
  </section>;
}

function Watch({preview, symbol, select, quote, list, group, groupBy}: {list:Result<Data["watchlist"]>; group?:number;groupBy:(n:number)=>void;preview:boolean; symbol:string; select:(v:Entry)=>void; quote?:Quote}) {
  const [query, type] = useState("");
  const [term, search] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => search(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  const found = useRead(preview, "search", term ? {keyword:term} : null);
  const read = term ? found : list;
  return <aside className="om-watch surface-porcelain">
    <div className="om-fields">
      <input type="search" placeholder="搜尋代號或名稱" aria-label="搜尋台股" maxLength={80} value={query} onChange={e => type(e.target.value)}/>
      <select aria-label="自選群組" value={group ?? list.data?.selection.group_id ?? ""} onChange={e => {
        groupBy(Number(e.target.value)); type(""); search("");
      }}>
        {!list.data?.selection.group_id && <option value="" disabled>自選群組</option>}
        {list.data?.groups.map(g => <option key={g.group_id} value={g.group_id}>{g.parent_id ? "　" : ""}{g.group_name}</option>)}
      </select>
      <small>{term ? "搜尋結果" : "自選快照"} · {read.data?.items.length ?? "—"} 筆 {!term && list.data?.status} <State read={read}/></small>
      {!term && <Notes list={list.data?.warnings}/>}
    </div>
    <div className="om-items">
      {read.data?.items.length===0 && <p>沒有符合的標的</p>}
      {read.data?.items.map((item,i) => {
        const selected = item.stock_id === symbol;
        const price = selected && quote ? quote.headline_price : item.price;
        const pct = selected && quote ? quote.headline_change_pct : item.change_pct;
        return <button key={item.stock_id+i} aria-pressed={selected} onClick={() => select(item)}>
          <span>{item.stock_name} <small>{item.stock_id}</small></span>
          {!term && <span>{fmt(price)} {delta(pct)}</span>}
          {!term && <small>{selected && quote ? [shortTime(quote.headline_event_time), quote.freshness.status, quote.headline_source].join(" ") :
            [shortTime(item.as_of),item.freshness_status,item.status,item.source].join(" ")}
            {(item.warning || item.reason_code) && <em title={item.warning || item.reason_code}>{item.warning || item.reason_code}</em>}</small>}
        </button>;
      })}
    </div>
    {list.data?.selection.truncated && <small>僅前 100 筆，請切換子群組或搜尋。</small>}
  </aside>;
}

function Depth({ q }: { q: Quote }) {
  const cap = Math.max(1,...[...q.bid,...q.ask].map(x => Number(x.size_lots) || 0));
  return <>
    <div className="om-stats">{[["開盤",q.ohlc.open],["參考",q.headline_reference_price],["最高",q.ohlc.high],["最低",q.ohlc.low],
      ["總量（張）",q.total_volume_lots],["漲跌",q.headline_change]].map(([key,v]) => <div key={key}><small>{key}</small><b>{fmt(v)}</b></div>)}</div>
    <h3>委買賣五檔</h3>
    <small>張 · {q.depth_available ? q.depth_live_available ? "即時" : "快照，非即時" : "深度不可用"}</small>
    <table aria-label="五檔"><thead><tr><th>買量</th><th>買價</th><th>賣價</th><th>賣量</th></tr></thead>
      <tbody>{[1,2,3,4,5].map(n => {
        const bid = q.bid.find(b => b.level===n), ask = q.ask.find(b => b.level===n);
        return <tr key={n}><td><i style={{width: Number(bid?.size_lots ?? 0)*100/cap+"%"}}/>{fmt(bid?.size_lots)}</td>
          <td className="rise">{fmt(bid?.price)}</td><td className="fall">{fmt(ask?.price)}</td>
          <td><i style={{width: Number(ask?.size_lots ?? 0)*100/cap+"%"}}/>{fmt(ask?.size_lots)}</td></tr>;
      })}</tbody></table>
    <small>買 {q.bid_depth_status ?? "—"} · 賣 {q.ask_depth_status ?? "—"}<br/>
      {q.depth_snapshot_source ?? q.source} · 快照 {stamp(q.depth_snapshot_event_time ?? q.snapshot_time)}</small>
    <h3>報價依據</h3>
    <small>{q.headline_source} {q.headline_basis} {q.headline_finalization} {q.session_phase}<br/>{q.observation_reason_code}
      {q.headline_decision_usable === false && " · 不供決策"}</small>
    <Notes list={[q.fallback_reason,q.freshness.source_error]}/>
  </>;
}
function Analysis({preview,symbol,interval}: {preview:boolean;symbol:string;interval:Span}) {
  const report = useRead(preview,"report",{symbol,interval});
  const r = report.data;
  return <article className="om-report"><State read={report}/>
    {r && <>
      <h3>{r.title}</h3><p>{r.summary}</p>
      <small>{r.status} {r.phase} {r.decision_usable === false && "僅供觀察"} · {r.basis}<br/>依據 {stamp(r.time)}<br/>產生 {stamp(r.generated_at)} {r.algorithm_version}</small>
      <Notes list={r.warnings}/>
      {r.rows.map((v,i) => <section key={i}><b>{v.label} · {v.display_value ?? "—"}</b><p>{v.description}</p><small>{v.source} {v.basis}</small></section>)}
      {r.levels.map(v => <div key={v.label}>{v.label}　<b>{fmt(v.price)}</b></div>)}
    </>}
  </article>;
}
const periods = { minute: "分時", "1d": "日 K", "1w": "週 K", "1mo": "月 K" };
export default function Market({ preview }: { preview: boolean }) {
  const [group, groupBy] = useState<number>();
  const {api, demo} = useWatch(preview);
  const [manage, open] = useState(false);
  const [revision, refreshList] = useState(0);
  const list = useRead(preview, "watchlist", {group}, revision, demo?.snapshot);
  const [view, setView] = useState("chart");
  const [current, choose] = useState<Entry>({stock_id:"2330", stock_name:"台積電"});
  const symbol = current.stock_id;
  const [period, switchTo] = useState<keyof typeof periods>("1d");
  const [collapsed, collapse] = useState(false);
  const [full, maximize] = useState(false);
  const [analysis, show] = useState(false);
  const [limit, extend] = useState(120);
  const minute = period === "minute";
  const interval = minute ? "1d" : period;
  const quote = useRead(preview,"quote",{symbol});
  const series = useRead(preview,"chart",view!=="chart" || minute ? null : {symbol,interval,limit});
  const intraday = useRead(preview,"intraday",view==="chart" && minute ? {symbol} : null);
  const graph = minute ? intraday : series;
  const q = quote.data, chart = graph.data, last = chart?.bars.at(-1);
  useEffect(() => {
    function close(e: KeyboardEvent) { if (e.key === "Escape" && !manage) maximize(false); }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [manage]);
  return <div className="omi" data-preview={preview} data-full={full}>
    {manage && <WatchManager api={api} preview={preview} initial={group ?? list.data?.selection.group_id ?? undefined}
      close={() => open(false)} sync={selected => {
        groupBy(selected);
        refreshList(n => n+1);
      }}/>}
    <Tape preview={preview}/>
    <div className="om-grid" data-hidden={collapsed}>
      <div className="om-tools">
        <button aria-expanded={!collapsed} onClick={() => collapse(!collapsed)}>{collapsed ? "展開自選" : "收合自選"}</button>
        <button aria-haspopup="dialog" onClick={() => open(true)}>管理自選</button>
        <strong>{preview ? "公開示例 · 虛構行情" : "OMI · 研究"}</strong>
        <Link href="/projects/omi">公開展示 ↗</Link>
        <button onClick={() => document.dispatchEvent(new Event("omi-refresh"))}>↻ 重新讀取</button>
      </div>
      <Watch list={list} group={group} groupBy={groupBy} preview={preview} quote={q} symbol={symbol} select={v => {
        choose(v); extend(120); if (view==="radar") setView("map"); if (matchMedia("(max-width: 800px)").matches) collapse(true);
      }}/>
      <section className="om-center surface-porcelain">
        <header><h2>{q?.stock_name || current.stock_name} <small>{symbol} {q?.market}</small></h2>
          <b data-price>{fmt(q?.headline_price)}</b> {delta(q?.headline_change_pct)}
          <button aria-pressed={full} onClick={() => maximize(!full)}>{full ? "退出全螢幕" : "⛶ 全螢幕"}</button>
        </header>
        <div className="om-source">
          {preview && <strong>公開示例 · </strong>}<State read={quote}/>
          {q && <>{stamp(q.headline_event_time)} 台北 · {q.headline_source || "—"} {!preview && "· "}<span className={q.freshness.is_stale ? "om-warn" : ""}>{!preview && q.freshness.status}
            {q.freshness.age_seconds != null && " · 快照時延遲 " + fmt(q.freshness.age_seconds) + " 秒"}</span></>}
        </div>
        <div className="om-controls om-tabs">
          {Object.entries({chart:"行情圖表",map:"價格地圖",radar:"Radar 掃描"}).map(([id,title]) =>
            <button key={id} aria-pressed={view===id} onClick={()=>setView(id)}>{title}</button>)}
        </div>
        {view==="radar" ? <Radar preview={preview} list={list} symbol={symbol} groupBy={groupBy}
          select={v=>{choose(v);extend(120);setView("map");}}/> :
          view==="map" ? <PriceMap preview={preview} symbol={symbol}
            frame={minute?"today":period==="1w"?"weekly":period==="1mo"?"monthly":"daily"}
            switchTo={f=>switchTo(({today:"minute",daily:"1d",weekly:"1w",monthly:"1mo"} as const)[f])}/> : <>
        <div className="om-controls om-period">
          {(Object.keys(periods) as (keyof typeof periods)[]).map(k => <button key={k} aria-pressed={period===k} onClick={() => {switchTo(k); extend(120);}}>{periods[k]}</button>)}
          {!minute && <button disabled={limit===600 || graph.busy} onClick={() => extend(limit===120 ? 300 : 600)}>{limit===600 ? "600 根" : "更多歷史"}</button>}
          <State read={graph}/>
        </div>
        {chart ? <Chart key={graph.key} bars={chart.bars} minute={minute} unit={chart.volume_unit}/> : <div className="om-canvas"/>}
        <footer>{chart && <><div>{chart.bars.length} 筆 · {last?.source ?? chart.source} · {stamp(last?.event)}　
          {chart.status} {chart.history} {chart.coverage_status} {chart.is_partial && "部分資料"} {last?.price_basis}
          {chart.lag_seconds != null && " · 延遲 " + fmt(chart.lag_seconds) + " 秒"} {chart.algorithm}
          {chart.volume_provider && " · 量 " + chart.volume_provider}</div>
          <Notes list={[...chart.warnings ?? [],chart.current_trade_unavailable_reason]}/></>}
          <a href="https://www.tradingview.com/" target="_blank" rel="noreferrer">TradingView Lightweight Charts™ · Copyright (с) 2025 TradingView, Inc.</a>
        </footer></>}
      </section>
      <aside className="om-detail surface-porcelain">
        <div className="om-controls"><button aria-pressed={!analysis} onClick={() => show(false)}>行情五檔</button>
          <button aria-pressed={analysis} onClick={() => show(true)}>個股分析</button></div>
        {analysis ? <><small>{periods[interval]} · {preview ? "分析示例" : "原端技術報告"}</small><Analysis preview={preview} symbol={symbol} interval={interval}/></>
          : q ? <Depth q={q}/> : <State read={quote}/>}
        {!preview && <Job/>}
      </aside>
    </div>
  </div>;
}
