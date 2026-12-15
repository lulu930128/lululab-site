import { useState } from "react";
import { useReconcile, Recovery } from "./actions";
import { counts, Status } from "./status";
import { fmt, stamp } from "./Chart";
import { useRead, type Data, type Entry, type Frame, type Result } from "./client";
import "./research.css";

const modes = {action:"行動",surge:"急升",breakout:"突破",volume:"量能",overheat:"過熱",weakness:"弱勢",risk:"風險",momentum:"動能",all:"全部"};
const frames = {today:"今日",daily:"日線",weekly:"週線",monthly:"月線"};

function Limits({items}:{items?:string[]}) {
  return items?.length ? <details><summary>限制與說明 · {items.length}</summary>
    {items.map((s,i)=><p key={i}>{s}</p>)}</details> : null;
}
function Outcomes({group,mode,preview}:{group:number;mode:string;preview:boolean}) {
  const [horizon,set] = useState(1);
  const [date,choose] = useState("");
  const [revision,refresh] = useState(0);
  const reconciliation = useReconcile(group,mode,revision,preview);
  const list = useRead(preview,"history",{group,mode},revision);
  const read = useRead(preview,"outcomes",{group,mode,horizon,date:date||undefined},revision);
  const d = read.data;
  return <div className="om-band">
    <div className="om-controls">
      <label>觀察交易日 <select value={horizon} onChange={e=>{set(Number(e.target.value));choose("");}}>
        {Array.from({length:20},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
      <select aria-label="歷史成效" value={date} onChange={e=>choose(e.target.value)}>
        <option value="">最新成效</option>
        {list.data?.items.map(v=><option key={v.snapshot_date} value={v.snapshot_date}>{v.snapshot_date} · {v.selected_count} 筆</option>)}
      </select>
      {!preview && reconciliation.button}
      <button onClick={()=>refresh(n=>n+1)}>重讀成效</button>
    </div>
    <Status read={list}/><Status read={read}/>{reconciliation.notices}
    {d && <><p>{d.snapshot_date || "無快照"} · {d.status}　已結算 {d.finalized_count}　待確認 {d.pending_count}</p>
      <small>{counts(d.summary_state_counts)} {counts(d.pending_reason_counts)}</small><Limits items={d.data_limitations}/>
      {d.items?.map(v=><details key={v.stock_id}><summary>{v.stock_id} {v.stock_name} · {v.summary_state} {v.pending_reason}</summary>
        收盤報酬率 {fmt(v.signal_close_return_pct)} ／ MFE {fmt(v.signal_mfe_pct)} ／ MAE {fmt(v.signal_mae_pct)}（%）· {v.outcome_quality}
      </details>)}</>}
  </div>;
}

export function Radar({preview,list,symbol,groupBy,select}:{preview:boolean;list:Result<Data["watchlist"]>;symbol:string;
  groupBy:(n:number)=>void;select:(item:Entry)=>void}) {
  const [mode,change] = useState("action");
  // A new watchlist selection/revision always starts with the saved snapshot.
  const [trial,requestTrial] = useState<string>();
  const live = trial === list.key;
  function scan(enabled:boolean) { requestTrial(enabled ? list.key : undefined); }
  const [revision,refresh] = useState(0);
  const [query,search] = useState("");
  const [bucket,filter] = useState("");
  const [review,toggle] = useState(false);
  const group = list.data?.selection.group_id;
  const read = useRead(preview,"radar",group?{group,mode,live}:null,revision,preview ? list.data : undefined);
  const d = read.data;
  const buckets = new Map(d?.items.map(v=>[v.bucket,v.bucket_label]));
  const rows = d?.items.filter(v=>(!bucket || bucket===v.bucket) && (v.stock_id+v.stock_name).includes(query.trim()));
  function reset(){ filter(""); search(""); scan(false); }
  return <div className="om-research">
    <div className="om-controls">
      <select aria-label="掃描群組" value={group ?? ""} onChange={e=>{reset();groupBy(Number(e.target.value));}}>
        {!group && <option value="" disabled>選擇群組</option>}
        {list.data?.groups.map(g=><option key={g.group_id} value={g.group_id}>{g.group_name}</option>)}
      </select>
      <select aria-label="掃描模式" value={mode} onChange={e=>{reset();change(e.target.value);}}>
        {Object.entries(modes).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select>
      <button aria-pressed={!live} onClick={()=>{filter("");scan(false);refresh(n=>n+1);}}>讀取快照</button>
      <button aria-pressed={live} disabled={!group || (live && read.busy)} onClick={()=>{filter("");scan(true);refresh(n=>n+1);}}>
        {preview?"盤中示例":"盤中試算"}</button>
      <button aria-pressed={review} onClick={()=>toggle(!review)}>成效追蹤</button>
    </div>
    <Status read={list}/><Status read={read}/>
    {!group && !list.busy && <p>尚未取得自選群組。</p>}
    {read.error && !live && <p>無法讀取本期快照，可改用盤中試算。</p>}
    {group && review && <Outcomes key={group+mode} group={group} mode={mode} preview={preview}/>}
    {d && <>
      <div className="om-band">
        <b>{d.engine || "Radar v2"}　{live?"盤中試算":d.snapshot_date || "快照"}</b> · {stamp(d.calculated_at)} 台北
        <small>交易日 {d.trade_date || "—"} ／ 目標 {d.target_trade_date || "—"} · {preview?"示例":d.is_current?"當期":"未確認當期"} · {d.cache_status}</small>
        <small>掃描 {d.requested_stock_count}　結果 {d.items.length}　過期 {d.stale_stock_count}　缺值 {d.no_data_count}　錯誤 {d.error_count}</small>
        <Limits items={d.data_limitations}/>
      </div>
      <div className="om-controls">
        <input type="search" placeholder="篩選掃描結果" aria-label="篩選掃描結果" value={query} onChange={e=>search(e.target.value)}/>
        <select value={bucket} aria-label="訊號分類" onChange={e=>filter(e.target.value)}>
          <option value="">所有訊號</option>{[...buckets].map(([id,label])=><option value={id} key={id}>{label}</option>)}
        </select><small>{rows?.length} 筆 · 點選標的開啟價格地圖</small>
      </div>
      {rows?.length===0 && <p>本次條件下沒有結果。</p>}
      {rows?.map(v=><article key={v.stock_id} className="om-match" data-selected={symbol===v.stock_id}>
        <button onClick={()=>select(v)}>
          <span><b>{v.stock_id}　{v.stock_name}</b><small>{v.trade_date} {v.time}</small></span>
          <span>{v.bucket_label}<small>#{v.rank} · 優先度 {fmt(v.priority_score)}</small></span>
          <span>{fmt(v.close)}<small className={Number(v.change_pct)>0?"rise":Number(v.change_pct)<0?"fall":""}>{fmt(v.change_pct,true)}{v.change_pct!=null && "%"}</small></span>
        </button>
        <details><summary>{v.stale && "過期 · "}{v.error_message || v.reason || v.action_label || "查看依據"}</summary>
          <p>{[v.direction_label,v.action_label,v.setup_label,v.risk_label,v.timing_label,v.data_status].filter(Boolean).join(" · ")}</p>
          <small>證據 {fmt(v.evidence_score)}　信心 {fmt(v.confidence_score)}　風險 {fmt(v.risk_score)}　衝突 {fmt(v.conflict_score)}</small>
          <p>{[...v.matched_signal_labels??[],...v.technical_notes??[]].join(" ・ ")}</p>
        </details>
      </article>)}
    </>}
  </div>;
}

type Target = {symbol:string;frame:Frame};
function Bands({data:d}:{data:Data["map"]}) {
  const [picked,pick] = useState("");
  const {lower_bound:lo,upper_bound:hi} = d.axis;
  const inside = (n:number)=>lo!=null && hi!=null && hi>lo && n>=lo && n<=hi;
  const at = (n:number)=>((n-lo!)/(hi!-lo!)*100)+"%";
  const zones = [...d.zones].sort((a,b)=>b.anchor_price-a.anchor_price);
  const z = zones.find(v=>v.zone_id===picked) ?? zones[0];
  const ref = d.reference.price;
  return <>
    <div className="om-scale"><span>{fmt(lo)}</span><span>參考 {fmt(ref)} · {d.axis.is_legal_limit?"法定範圍":"顯示範圍，非漲跌停"}</span><span>{fmt(hi)}</span></div>
    <div className="om-lanes">
      {zones.map(v=>{
        const visible = inside(v.lower_bound) && inside(v.upper_bound) && v.geometry_status==="ready";
        return <button key={v.zone_id} data-side={v.side} aria-pressed={z===v} onClick={()=>pick(v.zone_id)}>
          <b>{v.tier_label}</b>
          <span className="om-track">
            {ref!=null && inside(ref) && <i style={{left:at(ref)}}/>}
            {visible ? <span style={{left:at(v.lower_bound),width:((v.upper_bound-v.lower_bound)/(hi!-lo!)*100)+"%"}}/> :
              <small>{v.geometry_status==="ready"?"超出顯示範圍":"形狀不可用"}</small>}
            {visible && inside(v.anchor_price) && <em style={{left:at(v.anchor_price)}}/>}
          </span>
          <span>{fmt(v.lower_bound)} – {fmt(v.upper_bound)}</span>
        </button>;
      })}
    </div>
    {z && <div className="om-band">
      <b>{z.tier_label}　{z.primary_label} · 錨點 {fmt(z.anchor_price)}</b>
      <small>{z.timeframes.join(" / ")} · 強度 {z.strength} · 信心 {z.confidence} · {z.scanner_eligible?"可供掃描":"未納入掃描"}</small>
      <p>證據範圍 {fmt(z.evidence_lower_bound)} – {fmt(z.evidence_upper_bound)}　{z.scanner_reason_codes.join(" · ")}</p>
      {d.levels.filter(l=>z.evidence_ids.includes(l.evidence_id)).map(l=><small key={l.evidence_id}>{l.label} · {fmt(l.price)} · {l.timeframe} · {l.evidence_state}</small>)}
    </div>}
  </>;
}

export function PriceMap({preview,symbol,frame,switchTo}:Target & {preview:boolean;switchTo:(f:Frame)=>void}) {
  return <div className="om-research">
    <div className="om-controls">
      {(Object.keys(frames) as Frame[]).map(f=><button key={f} aria-pressed={f===frame} onClick={()=>switchTo(f)}>{frames[f]}</button>)}
    </div>
    <MapBody key={symbol+frame} preview={preview} symbol={symbol} frame={frame}/>
  </div>;
}

function MapBody({preview,symbol,frame}:Target & {preview:boolean}) {
  const [candidate,simulate] = useState<number>();
  const [revision,refresh] = useState(0);
  const read = useRead(preview,"map",{symbol,frame,candidate},revision);
  const d = read.data;
  const reload=()=>refresh(n=>n+1);
  const needsHistory = !!d && d.status!=="not_applicable" && (!d.structure_input_usable || d.missing.length>0);
  return <>
    {(frame==="daily" || frame==="today") && <form className="om-controls" onSubmit={e=>{
      e.preventDefault();simulate(Number(new FormData(e.currentTarget).get("price")));
    }}><input type="number" name="price" min=".01" step="any" required aria-label="假設收盤價" placeholder="假設收盤價"/>
      <button>試算</button>{candidate!=null && <button type="reset" onClick={()=>simulate(undefined)}>清除假設</button>}
    </form>}
    <Status read={read}/>
    {read.error && <button onClick={reload}>重新讀取地圖</button>}
    {d && <>
      <div className="om-band">
        <b>{symbol} · {frames[d.structure_timeframe]}結構　{d.status}</b> · {d.structure_input_usable?"結構可用":"結構未確認"} ／ {d.decision_usable?"決策可用":"不可用於決策"}
        <small>基準 {d.reference.trade_date || "—"} · {fmt(d.reference.price)} · {d.reference.source_capability || d.reference.authority} {d.reference.freshness_status}</small>
        <small>產生 {stamp(d.generated_at)} 台北 · 證據 {d.evidence_timeframes.join(" / ")} · 事件涵蓋 {d.coverage || "—"}</small>
        {d.technical.research_input_requirement?.required_bars && <small>採完成週期，需求 {d.technical.research_input_requirement.required_bars} 根</small>}
      </div>
      {candidate!=null && <div className="om-band">假設收盤 {fmt(candidate)} · 原端採用 {fmt(d.candidate.candidate_close)} · {d.candidate.target_trade_date}
        {d.candidate.projections.map(v=><small key={v.period}>MA{v.period} {fmt(v.projected_ma)} · 轉折 {fmt(v.transition_price)} {v.relation}</small>)}</div>}
      {d.markers.map((v,i)=><small key={i}>{v.label} {fmt(v.price)} · {v.finalization} · {v.decision_usable?"可用":"僅觀察"}</small>)}
      {d.zones.length ? <Bands data={d}/> : <p>原端未提供區間。</p>}
      {d.missing.length>0 && <p className="om-warn">缺項 · {d.missing.join(" / ")}</p>}
    </>}
    {/* MapBody is keyed by symbol and frame. Map requests must not remount the job tracker. */}
    {!preview && <Recovery symbol={symbol} frame={frame} needed={needsHistory} reload={reload}/>}
    {d && <>
      <b>{d.technical.headline}</b><p>{d.technical.summary}</p>
      {d.changes.map(v=><p key={v.key}>◇ {v.label} {fmt(v.threshold_price)} · {v.relation} · {v.result_summary} {!v.decision_usable && "（僅觀察）"}</p>)}
      <details><summary>全部價位 · {d.levels.length}</summary>{d.levels.map(l=><p key={l.evidence_id}>{l.label} {fmt(l.price)} · {l.timeframe} · {l.evidence_state} {!l.research_usable && "（僅觀察）"}</p>)}</details>
      <Limits items={[...d.warnings,...d.limitations]}/>
    </>}
  </>;
}
