import { readLessons, type Language } from "./lessons";
import type { StudyCoaching, StudyContext, StudyHistory, StudyIelts, StudyListInfo, StudyLists, StudyQueue, StudySummary, StudyTarget } from "./studyTypes";
import { join, label, reasons, score, stamp } from "./studyViews";

export const titles = {
  library: "正式學習庫", due: "到期複習", plan: "學習計畫", lists: "教材清單",
  history: "歷次練習", summary: "學習統計", progress: "技能進度", context: "弱點診斷",
  weaknesses: "弱點分析", ielts: "IELTS 紀錄", reference: "Reference Catalog",
};
export type View = keyof typeof titles;
export type Filters = Partial<Record<"query" | "kind" | "jlpt_level" | "cefr_level" | "source_id" |
  "part_of_speech" | "skill" | "module" | "date_from" | "date_to" | "requested_level", string>>;
export type Position = { offset: number; cursor?: string };
export type Read = <T>(op: string, args: object) => Promise<T>;
export type Row = { id: string; title: string; tag?: string; note?: string; target?: StudyTarget };
export type Page =
  | { type: "rows"; rows: Row[]; next?: Position; note: string }
  | { type: "summary"; data: StudySummary }
  | { type: "context"; data: StudyContext }
  | { type: "coaching"; data: StudyCoaching }
  | { type: "ielts"; data: StudyIelts };

export const listSource = (s: StudyListInfo) => join(s.source_name, s.source_version, s.list_type);
export const initial = { offset: 0 };
const range = (offset: number, count: number, total?: number) =>
  count ? (offset + 1) + "–" + (offset + count) + (total == null ? "" : " / " + total) : "本頁 0 筆";
const bound = (count: number, limit: number) => count + " 筆" + (count >= limit ? " · 已達單次上限" : "");

function taipei(date: string, end = false) {
  return new Date(Date.parse(date + "T00:00:00+08:00") + (end ? 86400000 : 0)).toISOString();
}

export async function readPage(call: Read, language: Language, view: View, filters: Filters, { offset, cursor }: Position): Promise<Page> {
  const args = { language, ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)) };
  switch (view) {
    case "library":
    case "reference": {
      const reference = view === "reference";
      const page = await call<{ items: unknown[]; total: number; more: boolean }>("study.search", { ...args, reference, offset });
      const rows = (page.items.length ? readLessons(page, language, reference) : []).map(item => ({
        id: item.id, title: item.title, tag: join(item.kind, item.level),
        note: reference ? item.source : item.reading || item.meaning || item.id,
      }));
      return { type: "rows", rows, note: range(offset, rows.length, page.total),
        next: page.more && rows.length ? { offset: offset + rows.length } : undefined };
    }
    case "due":
    case "plan": {
      const queue = await call<StudyQueue>("study." + view, args);
      return { type: "rows", note: join(view === "plan" ? "建議順序" : "依原庫排序", `本次讀取 ${queue.items.length} 筆 · 單次上限 ${queue.limit} 筆`,
        queue.as_of && "截至 " + stamp(queue.as_of)),
        rows: queue.items.map((t, i) => ({
          id: t.item_id, title: (view === "plan" ? (i + 1) + ". " : "") + t.title, target: t,
          tag: join(label(t.kind), t.jlpt_level, t.cefr_level),
          note: view === "plan" ? reasons(t) || "未提供推薦理由" : "到期 " + stamp(t.due_at),
        })) };
    }
    case "history": {
      const page = await call<StudyHistory>("study.history", language === "japanese" ? { language, cursor } : { language, offset });
      const rows = page.items.map(s => ({
        id: s.session_id, title: s.title || s.practice_type || s.session_id,
        tag: score(s), note: join(stamp(s.completed_at), s.requested_level, label(s.practice_type)),
      }));
      if (page.more && (!rows.length || (language === "japanese" && (!page.cursor || page.cursor === cursor)))) throw Error("REJECTED");
      return { type: "rows", rows, note: range(offset, rows.length, page.total),
        next: page.more ? { offset: offset + rows.length, cursor: page.cursor ?? undefined } : undefined };
    }
    case "lists": {
      const { lists, limit } = await call<StudyLists>("study.lists", args);
      return { type: "rows", note: bound(lists.length, limit), rows: lists.map(s => ({
        id: s.list_id, title: s.title, tag: s.active_entries + " 筆", note: listSource(s),
      })) };
    }
    case "summary":
      return { type: view, data: (await call<{ summary: StudySummary }>("study.summary", args)).summary };
    case "context":
      return { type: view, data: await call("study.context", args) };
    case "progress":
    case "weaknesses":
      return { type: "coaching", data: await call("study.coaching", { ...args, view }) };
    case "ielts":
      return { type: view, data: await call("study.ielts", { ...args,
        date_from: filters.date_from && taipei(filters.date_from),
        date_to: filters.date_to && taipei(filters.date_to, true) }) };
  }
}
