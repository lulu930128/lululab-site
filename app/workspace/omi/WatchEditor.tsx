import { useEffect, useState } from "react";
import { errors } from "../Connection";
import { useRead } from "./client";
import { branches, groupName, memberName, scopeIds, type Change, type Group, type Member, type WatchAPI } from "./watchModel";

export type Editor =
  | { kind: "groupCreate" | "rename" | "groupMove" | "itemCreate" }
  | { kind: "itemEdit" | "itemMove"; item: Member };
const titles = {
  groupCreate:"新增群組", rename:"群組改名", groupMove:"移動或排序群組",
  itemCreate:"新增成員", itemEdit:"編輯成員", itemMove:"移動或排序成員",
};
export type Save = (change: Change, description: string, source?: number) => void;

function StockInput({preview, value, set}: {preview:boolean; value:string; set:(s:string)=>void}) {
  const [keyword, search] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => search(value.trim()), 300);
    return () => clearTimeout(timer);
  }, [value]);
  const result = useRead(preview, "search", keyword ? {keyword} : null);
  return <>
    <label>股票代號或名稱
      <input required value={value} onChange={e=>set(e.target.value.toUpperCase())} maxLength={80}
        placeholder={preview ? "搜尋示例中的股票" : "輸入代號，或搜尋後選取"} autoComplete="off"/>
    </label>
    {keyword === value.trim() && <div className="ow-results">
      {result.busy && <small>搜尋中…</small>}
      {result.error && <small role="alert">{result.error}</small>}
      {result.data?.items.length === 0 && <small>查無標的，請核對代號。</small>}
      {result.data?.items.map(v => <button type="button" key={v.stock_id} aria-pressed={v.stock_id===value}
        onClick={()=>set(v.stock_id)}>{v.stock_id} {v.stock_name} · {v.market ?? "—"}</button>)}
    </div>}
  </>;
}

function Position({options}: {options:{id:number;label:string}[]}) {
  return <label>放置位置
    <select name="before">
      <option value="">移到最後</option>
      {options.map(o => <option key={o.id} value={o.id}>在 {o.label} 之前</option>)}
    </select>
  </label>;
}

function MemberPosition({api, item, target, ready}: {api:WatchAPI;item:Member;target:number;ready:(id:number)=>void}) {
  const [rows, loaded] = useState<Member[]>();
  const [error, warn] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    api.members({group:target, children:false}, signal).then(
      result => { if (!signal.aborted) { loaded(result); ready(target); } },
      e => { if (!signal.aborted) warn(errors[e.message] || "無法讀取順序，請取消後重讀。"); },
    );
    return () => controller.abort();
  }, [target,api,ready]);
  return rows ? <Position options={rows.filter(m => m.id !== item.id).map(m => ({id:m.id, label:memberName(m)}))}/>
    : <small role={error ? "alert" : "status"}>{error || "讀取完整順序…"}</small>;
}

export default function WatchEditor({editor,api,preview,groups,group,cancel,save}: {
  editor: Editor; api: WatchAPI; preview: boolean; groups: Group[]; group?: Group; cancel:()=>void; save: Save;
}) {
  const {kind} = editor;
  const item = "item" in editor ? editor.item : undefined;
  const [name, type] = useState(kind === "rename" ? group!.group_name : "");
  const [target, setTarget] = useState<number|null>(item?.group_id ?? (kind === "groupMove" ? group!.parent_id : group?.id ?? null));
  const [ready, prepared] = useState<number>();
  const exclude = kind === "groupMove" ? scopeIds(groups,{group:group!.id,children:true}) : new Set();
  const targetName = target ? groupName(groups.find(g=>g.id===target)!) : "最上層";
  const enabledText = (enabled:boolean) => enabled ? "啟用" : "停用";
  return <form className="ow-editor" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const enabled = data.has("enabled");
    const note = String(data.get("note") ?? "") || null, tags = String(data.get("tags") ?? "") || null;
    const before = Number(data.get("before")) || null;
    const position = event.currentTarget.querySelector<HTMLSelectElement>("select[name=before]");
    const place = targetName + "，" + position?.selectedOptions[0].text;
    switch (kind) {
      case "groupCreate":
        return save({op:kind, args:{parent_id:target, group_name:name.trim(), is_active:enabled}},
          "在" + targetName + "新增「" + name.trim() + "」並" + enabledText(enabled));
      case "rename":
        return save({op:"groupUpdate",args:{id:group!.id, group_name:name.trim()}},
          "將" + groupName(group!) + "改名為「" + name.trim() + "」");
      case "groupMove":
        return save({op:kind,args:{id:group!.id, parent_id:target, before_group_id:before}},
          "將" + groupName(group!) + "移至" + place);
      case "itemCreate":
        return save({op:kind,args:{group_id:group!.id, stock_id:name.trim(), enabled, note, tags}},
          "將 " + name.trim() + " 加入" + groupName(group!) + "並" + enabledText(enabled));
      case "itemEdit": {
        const annotations = {
          ...(note !== (item!.note || null) ? {note} : {}),
          ...(tags !== (item!.tags || null) ? {tags} : {}),
        };
        if (!Object.keys(annotations).length) return cancel();
        return save({op:"itemUpdate",args:{id:item!.id,...annotations}},
          "更新群組 #" + item!.group_id + " 的 " + memberName(item!) + " 備註與標籤", item!.group_id);
      }
      case "itemMove":
        if (position) save({op:kind,args:{id:item!.id,group_id:target!,before_item_id:before}},
          "將 " + memberName(item!) + " 從群組 #" + item!.group_id + " 移至" + place, item!.group_id);
    }
  }}>
    <h3>{titles[kind]}</h3>
    {item && <p>{memberName(item)} · {groupName(groups.find(g=>g.id===item.group_id)!)}</p>}
    {kind === "itemCreate" && <><p>加入 {groupName(group!)}</p><StockInput value={name} set={type} preview={preview}/></>}
    {(kind === "groupCreate" || kind === "rename") &&
      <label>群組名稱<input required maxLength={120} value={name} onChange={e=>type(e.target.value)}/></label>}
    {(kind === "groupCreate" || kind === "groupMove" || kind === "itemMove") &&
      <label>{kind === "itemMove" ? "目標群組" : "上層群組"}
        <select value={target ?? ""} onChange={e=>{ prepared(undefined); setTarget(Number(e.target.value) || null); }}>
          {kind !== "itemMove" && <option value="">最上層</option>}
          {branches(groups).filter(g => !exclude.has(g.id)).map(g =>
            <option key={g.id} value={g.id}>{"　".repeat(g.depth)}{groupName(g)}</option>)}
        </select>
      </label>}
    {kind === "groupMove" && <Position key={target} options={groups.filter(g=>g.parent_id===target && g.id!==group!.id)
      .map(g=>({id:g.id,label:groupName(g)}))}/>}
    {kind === "itemMove" && <MemberPosition key={target} api={api} target={target!} item={item!} ready={prepared}/>}
    {(kind === "itemCreate" || kind === "itemEdit") && <>
      <label>備註<textarea name="note" rows={3} defaultValue={item?.note ?? ""}/></label>
      <label>標籤<input name="tags" defaultValue={item?.tags ?? ""}/></label>
    </>}
    {(kind === "itemCreate" || kind === "groupCreate") &&
      <label className="ow-check"><input type="checkbox" name="enabled" defaultChecked/>建立時啟用</label>}
    <div className="ow-actions">
      <button type="button" onClick={cancel}>取消</button>
      <button className="ow-primary" disabled={kind === "itemMove" ? ready!==target
        : kind === "itemCreate" ? !/^[0-9]{4,6}[A-Z]?$/.test(name.trim())
        : (kind === "rename" || kind === "groupCreate") && (!name.trim() || (kind === "rename" && name.trim() === group?.group_name))}>
        {kind.endsWith("Move") ? "移動" : "儲存"}
      </button>
    </div>
  </form>;
}
