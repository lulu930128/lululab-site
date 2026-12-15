import type { Data } from "./client";
import { entries, example } from "./example";
import { scopeIds, type Group, type Member, type Scope, type WatchAPI } from "./watchModel";

// A fresh, disposable universe for each mounted public Market. No storage or network.
export function sampleWatch(): WatchAPI & { snapshot(group?: number): Data["watchlist"] } {
  const groups: Group[] = example("watchlist", {}).groups.map(({group_id, group_name}) => ({
    id: group_id, group_name, parent_id: group_id === 1 ? null : 1,
    description: null, is_active: true, sort_order: group_id * 100,
  }));
  const members: Member[] = [];
  for (const {id} of groups) {
    const rows = id === 1 ? [entries[5]] : example("watchlist", {group:id}).items;
    for (const entry of rows) members.push({
      id: members.length + 1, group_id:id, stock_id:entry.stock_id, stock_name:entry.stock_name,
      market:entry.market ?? null, priority:(entries.findIndex(e => e.stock_id === entry.stock_id) + 1) * 100,
      note:null, tags:null, enabled:true,
    });
  }
  members.push({...members[1], id:members.length + 1, group_id:1, enabled:false});
  const sorted = () => [...groups].sort((a,b) => a.sort_order-b.sort_order || a.id-b.id);
  function list(scope: Scope) {
    const ids = scopeIds(groups, scope);
    return members.filter(m => ids.has(m.group_id) && (scope.enabled == null || scope.enabled === m.enabled))
      .sort((a,b) => a.priority-b.priority || a.id-b.id);
  }
  function insert<T extends {id:number}>(siblings:T[], row:T, before:number|null) {
    const next = siblings.filter(v => v.id !== row.id);
    next.splice(before == null ? next.length : next.findIndex(v => v.id === before), 0, row);
    return next;
  }
  return {
    snapshot(selected) {
      const active = sorted().filter(g => g.is_active);
      const group = active.find(g => g.id === selected) ?? active.find(g => !g.parent_id);
      const symbols = group ? list({group:group.id, children:true, enabled:true}).map(m => m.stock_id) : [];
      return {
        groups:active.map(g => ({group_id:g.id, group_name:g.group_name, parent_id:g.parent_id})),
        selection:{group_id:group?.id ?? null, truncated:false},
        items:Array.from(new Set(symbols), id => entries.find(e => e.stock_id === id)!),
      };
    },
    groups:async () => structuredClone(sorted()),
    members:async scope => structuredClone(list(scope)),
    async save(change) {
      const {op,args} = change;
      if (op === "groupCreate") {
        const row = {...args, id:groups.length+1, description:null, sort_order:100};
        groups.push(row);
        return row;
      }
      if (op === "itemCreate") {
        const stock = entries.find(e => e.stock_id === args.stock_id);
        if (!stock) throw Error("OMI_MISSING");
        if (members.some(m => m.group_id === args.group_id && m.stock_id === args.stock_id)) throw Error("OMI_CONFLICT");
        const row = {...args, id:members.length+1, stock_name:stock.stock_name, market:stock.market, priority:100};
        members.push(row);
        return row;
      }
      if (op === "groupUpdate" || op === "groupMove") {
        const row = groups.find(g => g.id === args.id)!;
        if (op === "groupUpdate") Object.assign(row,args);
        else {
          const siblings = sorted().filter(g => g.parent_id === args.parent_id);
          row.parent_id = args.parent_id;
          insert(siblings,row,args.before_group_id).forEach((g,i) => g.sort_order = (i+1)*100);
        }
        return row;
      }
      const row = members.find(m => m.id === args.id)!;
      if (op === "itemUpdate") Object.assign(row,args);
      else {
        const siblings = list({group:args.group_id, children:false});
        if (siblings.some(m => m.id !== row.id && m.stock_id === row.stock_id)) throw Error("OMI_CONFLICT");
        row.group_id = args.group_id;
        insert(siblings,row,args.before_item_id).forEach((m,i) => m.priority = (i+1)*100);
      }
      return row;
    },
  };
}
