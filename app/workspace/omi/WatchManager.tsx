import { useCallback, useEffect, useRef, useState } from "react";
import { errors } from "../Connection";
import WatchEditor, { type Editor, type Save } from "./WatchEditor";
import { branches, groupName, memberName, scopeIds, matchesChange, type Group, type Member, type WatchAPI } from "./watchModel";
import "./watch.css";

type Query = { group?: number; children: boolean; enabled?: boolean };
type Panel = { groups: ReturnType<typeof branches>; current?: Group; items: Member[]; query: Query };
const pageSize = 20;

export default function WatchManager({api, preview, initial, close, sync}: {
  api: WatchAPI; preview:boolean; initial?:number; close:()=>void; sync:(group?:number)=>void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const request = useRef<AbortController | null>(null);
  const [start] = useState({group:initial,children:false});
  const [panel, show] = useState<Panel>();
  const [page, setPage] = useState(0);
  const [editor, edit] = useState<Editor>();
  const [loading, load] = useState(true);
  const [saving, lock] = useState(false);
  const [notice, inform] = useState("");
  const [warning, warn] = useState("");
  const [readError, report] = useState("");
  const [query, select] = useState<Query>(start);

  const reload = useCallback(async (query: Query, source?: number) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const {signal} = controller;
    load(true);
    report("");
    select(query);
    edit(undefined);
    show(undefined);
    try {
      const groups = branches(await api.groups(signal));
      const current = groups.find(g => g.id === query.group) ?? groups.find(g=>g.is_active) ?? groups[0];
      const scope = current && {...query,group:current.id};
      const items = scope ? await api.members(scope,signal) : [];
      if (scope) {
        const ids = scopeIds(groups,scope);
        if (items.some(m=>!ids.has(m.group_id))) throw Error("OMI_IDENTITY");
      }
      // Query both sides of a move, including disabled members, even after a lost response.
      const previous = source && source !== current?.id && groups.some(g=>g.id===source)
        ? await api.members({group:source,children:false},signal) : [];
      if (signal.aborted) return;
      show({groups,current,items,query:scope ?? query});
      setPage(0);
      return {groups,current,items,previous};
    } catch (e) {
      if (!signal.aborted) report(e instanceof Error && errors[e.message] || "自選讀取失敗");
    } finally {
      if (!signal.aborted) load(false);
    }
  },[api]);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    const timer = setTimeout(()=>void reload(start),0);
    return () => { clearTimeout(timer); request.current?.abort(); node.close(); };
  },[reload,start]);

  const groups = panel?.groups ?? [], current = panel?.current;
  const save: Save = async (change, description, source) => {
    if (pending.current || !panel || !window.confirm((preview ? "僅變更本頁虛構示例。\n" : "將寫入 OMI 自選。\n") + description + "？")) return;
    pending.current = true;
    lock(true);
    warn("");
    inform("");
    edit(undefined);
    const {op,args} = change;
    const target = "group_id" in args ? args.group_id : source;
    const item = op.startsWith("item");
    let id: number | undefined;
    try {
      const receipt = await api.save(change);
      id = receipt.id;
      inform((preview ? "示例已更新" : "OMI 已回覆成功") + " · " + (item ? "成員" : "群組") + " #" + id);
    } catch (e) {
      warn(e instanceof Error && errors[e.message] || errors.UNKNOWN);
    }
    try {
      if (!dialog.current?.open) return;
      const selected = item ? target : id ?? current?.id;
      const fresh = await reload({group:selected,children:false}, source);
      if (fresh && id) {
        if (!matchesChange(change,id,fresh)) warn("重讀內容與回覆不符，請核對原端，勿重送。");
        if (item) setPage(Math.max(0,Math.floor(fresh.items.findIndex(m=>m.id===id)/pageSize)));
      }
      sync(fresh?.current?.is_active ? fresh.current.id : undefined);
    } finally {
      pending.current = false;
      lock(false);
    }
  };

  const navigate = (n:number) => {
    setPage(n);
    viewport.current?.scrollTo(0,0);
  };
  const pick = (group:number) => void reload({...panel!.query,group});
  const from = page * pageSize, count = panel?.items.length ?? 0;
  return <dialog className="ow" ref={dialog} aria-labelledby="ow-title"
    onCancel={e=>{e.preventDefault(); if (!pending.current) { if (editor) edit(undefined); else close(); }}}>
    <div className="ow-bar">
      <div><h2 id="ow-title">管理自選</h2><strong>{preview ? "虛構示例 · 變更只留在本頁" : "OMI · 台股自選"}</strong></div>
      <button disabled={saving} onClick={()=>void reload(panel?.query ?? query)}>重讀自選</button>
      <button disabled={saving} onClick={close}>關閉</button>
    </div>
    {(warning || notice || saving || readError) && <div className="ow-message" aria-live="polite">
      {warning && <p role="alert">{warning}</p>}
      {notice && <p>{notice}</p>}
      {saving && <p>{notice || warning ? "重新核對群組與成員…" : "等待回覆，請勿重送…"}</p>}
      {readError && <p role="alert">{readError}，請重讀自選。</p>}
    </div>}
    {loading && !saving && <p role="status" className="ow-blank">正在讀取群組及成員…</p>}
    {panel && (editor ?
      <WatchEditor {...{editor,api,preview,groups,group:current,save}} cancel={()=>edit(undefined)}/> :
      <div className="ow-body">
        <nav aria-label="群組階層">
          <button className="ow-new" onClick={()=>edit({kind:"groupCreate"})}>＋ 新增群組</button>
          <select aria-label="管理群組" value={current?.id ?? ""} onChange={e=>pick(Number(e.target.value))}>
            {groups.map(g=><option key={g.id} value={g.id}>{"　".repeat(g.depth)}{groupName(g)}</option>)}
          </select>
          <div className="ow-tree">
            {groups.map(g=><button key={g.id} aria-pressed={g.id===current?.id}
              style={{paddingLeft:10+Math.min(g.depth,6)*12}} onClick={()=>pick(g.id)}>
              {g.depth > 0 && <span aria-hidden>└ </span>}{g.group_name}
              <small>#{g.id}{!g.is_active && " · 停用"}</small>
            </button>)}
          </div>
        </nav>
        {!current ? <p className="ow-blank">尚無群組，請先新增群組。</p> :
        <section className="ow-list">
          <div className="ow-head">
            <div className="ow-actions"><h3>{groupName(current)}</h3>
              <button onClick={()=>edit({kind:"rename"})}>改名</button>
              <button onClick={()=>edit({kind:"groupMove"})}>移動／排序</button>
              <button onClick={()=>save({op:"groupUpdate",args:{id:current.id,is_active:!current.is_active}},
                (current.is_active?"停用":"啟用") + "群組 " + groupName(current))}>
                {current.is_active?"停用群組":"啟用群組"}</button>
            </div>
            {current.description && <p>{current.description}</p>}
            <div className="ow-actions">
              <label className="ow-check"><input type="checkbox" checked={panel.query.children}
                onChange={e=>void reload({...panel.query,children:e.target.checked})}/>含子群組</label>
              <select aria-label="成員狀態" value={String(panel.query.enabled ?? "")}
                onChange={e=>void reload({...panel.query,enabled:e.target.value==="" ? undefined : e.target.value==="true"})}>
                <option value="">全部成員</option><option value="true">已啟用</option><option value="false">已停用</option>
              </select>
              <button className="ow-primary" onClick={()=>edit({kind:"itemCreate"})}>＋ 新增成員</button>
            </div>
          </div>
          <div className="ow-rows" ref={viewport}>
            {!count && <p className="ow-blank">此範圍沒有成員。</p>}
            {panel.items.slice(from,from+pageSize).map(m=>
              <article key={m.id} aria-label={memberName(m)}>
                <div><b>{m.stock_id}　{m.stock_name ?? "—"}</b>
                  <small>成員 #{m.id} · {m.market ?? "—"} · {m.enabled?"已啟用":"已停用"}</small>
                  {panel.query.children && <small>{groupName(groups.find(g=>g.id===m.group_id)!)}</small>}
                  {m.note && <p>{m.note}</p>}{m.tags && <small>標籤 · {m.tags}</small>}
                </div>
                <div className="ow-actions">
                  <button onClick={()=>edit({kind:"itemEdit",item:m})}>編輯</button>
                  <button onClick={()=>edit({kind:"itemMove",item:m})}>移動／排序</button>
                  <button onClick={()=>save({op:"itemUpdate",args:{id:m.id,enabled:!m.enabled}},
                    (m.enabled?"停用":"啟用") + "群組 #" + m.group_id + " 的 " + memberName(m),m.group_id)}>
                    {m.enabled?"停用":"啟用"}</button>
                </div>
              </article>)}
          </div>
          <div className="ow-page">
            <small>{count ? (from+1)+"–"+Math.min(count,from+pageSize)+" ／ " : ""}共 {count} 筆</small>
            <button disabled={!page} onClick={()=>navigate(page-1)}>上一頁</button>
            <button disabled={from+pageSize>=count} onClick={()=>navigate(page+1)}>下一頁</button>
          </div>
        </section>}
      </div>)}
  </dialog>;
}
