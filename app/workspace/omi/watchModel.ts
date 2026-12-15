export type Group = {
  id: number; parent_id: number | null; group_name: string; description: string | null;
  sort_order: number; is_active: boolean;
};
export type Member = {
  id: number; group_id: number; stock_id: string; stock_name: string | null; market: string | null;
  note: string | null; tags: string | null; priority: number; enabled: boolean;
};
type Extra = Pick<Member, "tags" | "note">;
export type Change =
  | { op: "groupCreate"; args: Pick<Group, "parent_id" | "group_name" | "is_active"> }
  | { op: "groupUpdate"; args: { id: number } & ({ group_name: string } | { is_active: boolean }) }
  | { op: "groupMove"; args: { id: number; parent_id: number | null; before_group_id: number | null } }
  | { op: "itemCreate"; args: Extra & Pick<Member, "stock_id" | "group_id" | "enabled"> }
  | { op: "itemUpdate"; args: { id: number } & (Partial<Extra> | { enabled: boolean }) }
  | { op: "itemMove"; args: { id: number; group_id: number; before_item_id: number | null } };

export type Scope = { group: number; children: boolean; enabled?: boolean };
export type WatchAPI = {
  groups(signal: AbortSignal): Promise<Group[]>;
  members(scope: Scope, signal: AbortSignal): Promise<Member[]>;
  save(change: Change): Promise<{id: number}>;
};

// /tree defaults to active rows and disconnects active children of inactive parents.
// /groups supplies all siblings in original order, including ties resolved by ID.
export function branches(groups: Group[], parent: number | null = null) {
  const children = new Map<number | null, Group[]>();
  for (const g of groups) {
    if (!children.has(g.parent_id)) children.set(g.parent_id, []);
    children.get(g.parent_id)!.push(g);
  }
  const ordered: (Group & {depth: number})[] = [];
  const visited = new Set<number>();
  function walk(id: number | null, depth: number) {
    for (const g of children.get(id) ?? []) {
      if (visited.has(g.id)) throw Error("OMI_IDENTITY");
      visited.add(g.id);
      ordered.push({...g, depth});
      walk(g.id, depth + 1);
    }
  }
  walk(parent, 0);
  if (parent === null && ordered.length !== groups.length) throw Error("OMI_IDENTITY");
  return ordered;
}

export function scopeIds(groups: Group[], scope: Scope) {
  return new Set([scope.group, ...(scope.children ? branches(groups, scope.group).map(g => g.id) : [])]);
}

export function groupName(g: Group) {
  return g.group_name + " #" + g.id + (g.is_active ? "" : "（停用）");
}
export function memberName(m: Member) {
  return [m.stock_id, m.stock_name, "#" + m.id, m.enabled ? "" : "（停用）"].filter(Boolean).join(" ");
}

export function matchesChange(change: Change, id: number, read: {groups:Group[]; items:Member[]; previous:Member[]}) {
  const {op,args} = change;
  const rows = op.startsWith("group") ? read.groups : read.items;
  const row = rows.find(v=>v.id===id);
  if (!row || !Object.entries(args).every(([key,value]) =>
    key.startsWith("before_") || Reflect.get(row,key) === value)) return false;
  if (op === "groupMove") {
    const siblings = read.groups.filter(g=>g.parent_id===args.parent_id);
    return (siblings[siblings.findIndex(g=>g.id===id)+1]?.id ?? null) === args.before_group_id;
  }
  if (op === "itemMove") {
    return !read.previous.some(m=>m.id===id) &&
      (read.items[read.items.findIndex(m=>m.id===id)+1]?.id ?? null) === args.before_item_id;
  }
  return true;
}
