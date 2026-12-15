"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { type Language, type Lesson, readLessons } from "./lessons";
import StudyFilters from "./StudyFilters";
import { initial, listSource, readPage, titles, type Filters, type Page, type Position, type Read, type View } from "./studyPages";
import type { StudyList, StudySession, StudySources, StudyTarget } from "./studyTypes";
import { Coaching, Diagnosis, Ielts, join, Original, reasons, stamp, Statistics, type Links } from "./studyViews";
import "./study.css";

export type LessonProps = {
  language: Language; item: Lesson; target?: StudyTarget;
  reference: boolean; links: Links; refresh: () => Promise<void>;
};
type Client = { error: string; busy: boolean; run: (task: () => Promise<void>) => Promise<void>; call: Read };
type Extensions = {
  sources: (language: Language, signal: AbortSignal) => Promise<StudySources>;
  lesson: (props: LessonProps) => ReactNode;
};
type Detail =
  | { type: "list"; data: StudyList }
  | { type: "session"; data: StudySession; question?: string }
  | { type: "item"; data: Lesson; target?: StudyTarget };
const start = [initial];

export function StudyBoard({ language, client, owner, library }: {
  language: Language; client: Client; owner?: Extensions; library?: (reference: boolean) => ReactNode;
}) {
  const [view, setView] = useState<View>("library");
  const jp = language === "japanese";
  const views: View[] = jp
    ? ["library", "due", "plan", "lists", "history", "summary", "context"]
    : ["library", "due", "plan", "history", "summary", "progress", "weaknesses", "ielts", "reference"];
  return <div className={"study study-board" + (owner ? " owner" : "")}>
    <nav aria-label="學習功能" className="desk-tabs">
      {views.map(v => <button key={v} disabled={client.busy} aria-pressed={v === view} onClick={() => setView(v)}>
        {v === "library" && !owner ? "學習庫" : titles[v]}
      </button>)}
    </nav>
    {!owner && <small className="study-preview">虛構示例 · 示範進度與本機練習及私人資料分開。</small>}
    {library && (view === "library" || view === "reference") ? library(view === "reference") :
      <Panel key={view} view={view} client={client} owner={owner} language={language} />}
  </div>;
}

function Panel({ language, view, client, owner }: {
  language: Language; view: View; client: Client; owner?: Extensions;
}) {
  const { call, run, error, busy } = client;
  const [filters, setFilters] = useState<Filters>({});
  const [trail, setTrail] = useState(start);
  const [catalogOpened, setCatalogOpened] = useState(false);
  const [page, setPage] = useState<Page>();
  const [stack, setStack] = useState<Detail[]>([]);
  const [selected, setSelected] = useState("");
  const jp = language === "japanese";
  const reference = view === "reference";
  const detail = stack.at(-1);
  const rows = page?.type === "rows" ? page : null;
  const next = rows?.next;
  const load = useCallback((f: Filters, path: Position[]) => run(async () => {
    setFilters(f); setTrail(path); setSelected(""); setStack([]); setPage(undefined);
    setPage(await readPage(call, language, view, f, path[path.length - 1]));
    if (view === "reference") setCatalogOpened(true);
  }), [call, language, run, view]);
  useEffect(() => { void load({}, start); }, [load]);

  // Source statistics can be slow. Request them once per open catalog after
  // the initial entries load, independently of search and pagination.
  const [sources, setSources] = useState<StudySources["sources"]>();
  const [sourceError, setSourceError] = useState(false);
  const loadSources = owner?.sources;
  useEffect(() => {
    if (!loadSources || !catalogOpened || sources || sourceError) return;
    const ctl = new AbortController();
    void loadSources(language, ctl.signal)
      .then(data => { if (!ctl.signal.aborted) setSources(data.sources); })
      .catch(() => { if (!ctl.signal.aborted) setSourceError(true); });
    return () => ctl.abort();
  }, [language, loadSources, catalogOpened, sources, sourceError]);

  function open(type: Detail["type"], id: string, root = false, question?: string) {
    void run(async () => {
      if (root) { setSelected(id); setStack([]); }
      const parent = root ? [] : stack;
      if (type === "list") {
        const data = await call<StudyList>("study.list", { language, list: id });
        setStack([...parent, { type, data }]);
      } else if (type === "session") {
        const data = await call<StudySession>("study.sessions", { language, session: id });
        setStack([...parent, { type, data, question }]);
      } else {
        const result = await call("study.detail", { language, item: id, reference });
        const data = readLessons(result, language, reference)[0];
        const target = rows?.rows.find(row => row.id === id)?.target;
        setStack([...parent, { type, data, target }]);
      }
    });
  }
  const links: Links = { busy, item: id => open("item", id), session: (id, key) => open("session", id, false, key) };
  async function refresh() {
    // A submission can move the first history page and remove the reviewed item from the queue.
    setTrail(start);
    setPage(undefined);
    setPage(await readPage(call, language, view, filters, initial));
  }
  const pager = ["library", "reference", "history"].includes(view);
  const full = !rows;
  const rootType = view === "history" ? "session" : view === "lists" ? "list" : "item";
  return <>
    <div className="study-controls" data-detail={!!detail}>
      <StudyFilters jp={jp} view={view} sources={sources} busy={busy} update={f => load(f, start)} />
      {reference && <small>參考資料獨立於學習成果，僅供查閱。
        {sourceError ? <button className="quiet" onClick={() => setSourceError(false)}>來源讀取失敗，重試</button> :
          catalogOpened && !sources && <span>來源統計載入中…</span>}
        {sources?.filter(s => s.source_id === filters.source_id).map(s => <span key={s.source_id}>
          {join(s.source_id, s.release_version, s.license_id, s.entry_count == null ? "" : s.entry_count + " 筆")}
        </span>)}</small>}
      <div className="source-line tools">
        <span>{owner ? (jp ? "Japanese" : "English") + " Study Hub" : "示例"} · 台北時間</span>
        <span>{rows?.note}</span>
        {view === "ielts" && <span>含起訖日 · {join(filters.date_from || "不限", filters.date_to || "不限", filters.skill, filters.module)}</span>}
        {pager && <>
          <button className="quiet" disabled={busy || trail.length === 1} onClick={() => load(filters, trail.slice(0,-1))}>上一頁</button>
          <button className="quiet" disabled={busy || !next} onClick={() => next && load(filters, [...trail, next])}>下一頁</button>
        </>}
        <button className="quiet push" onClick={() => load(filters, trail)} disabled={busy}>重新讀取</button>
      </div>
    </div>
    {error && <p className="study-error" role="alert">{error}</p>}
    {busy && !page && !detail && <p role="status">讀取中…</p>}
    {(page || detail) && <div className="study-split" data-detail={!!detail} data-wide={full} aria-busy={busy}>
      {rows && <div className="entry-list surface-porcelain">
        {!rows.rows.length && <p className="study-empty" role="status">
          {view === "due" ? "目前沒有到期教材" : view === "plan" ? "目前沒有建議教材" :
            view === "history" ? "尚無練習紀錄" : "沒有符合條件的項目"}</p>}
        {rows.rows.map(row => <button disabled={busy} key={row.id} aria-pressed={row.id === selected}
          onClick={() => open(rootType, row.id, true)}>
          <span><strong>{row.title}</strong><small>{row.tag}</small></span>
          <span>{row.note}</span>
        </button>)}
      </div>}
      <article className="lesson surface-porcelain" key={stack.length + ":" + selected}>
        {detail ? <>
          <div className="tools study-back"><button className="quiet" disabled={busy} onClick={() => {
            if (stack.length === 1) setSelected("");
            setStack(stack.slice(0, -1));
          }}>← {stack.length > 1 ? "返回上一層" : titles[view]}</button></div>
          {detail.type === "session" && <Original data={detail.data} links={links} focus={detail.question} />}
          {detail.type === "list" && <ListDetail data={detail.data} links={links} />}
          {detail.type === "item" && (owner?.lesson ?? renderLesson)({
            language, item: detail.data, reference, links, target: detail.target, refresh,
          })}
        </> : <>
          {rows && <p>{rows.rows.length ? "從清單選一筆查看" + (view === "history" ? "原題與作答。" : "詳情。") : "尚無可顯示的詳情。"}</p>}
          {page?.type === "summary" && <Statistics data={page.data} jp={jp} />}
          {page?.type === "context" && <Diagnosis data={page.data} links={links} />}
          {page?.type === "coaching" && <Coaching data={page.data} links={links} weak={view === "weaknesses"} />}
          {page?.type === "ielts" && <Ielts data={page.data} links={links} />}
        </>}
      </article>
    </div>}
  </>;
}

function ListDetail({ data, links }: { data: StudyList; links: Links }) {
  return <>
    <h2>{data.list.title}</h2>
    <small>{join(data.list.list_id, listSource(data.list))}</small>
    <p>已讀取 {data.items.length} 筆
      {data.items.length >= data.limit && " · 已達單次上限"}</p>
    {data.items.map(e => <button key={JSON.stringify([e.entry_key, e.item_id])} className="study-evidence" disabled={links.busy || !e.item_id} onClick={() => links.item(e.item_id!)}>
      <span>{join(e.source_word, e.source_level, e.priority != null ? "優先序 " + e.priority : "")}
        <small>{join(e.entry_key, e.item_id)}</small></span><b>{e.item_id ? "看教材 →" : "未連結"}</b>
    </button>)}
  </>;
}

function renderLesson(props: LessonProps) { return <LessonBody {...props} />; }

export function LessonBody({ language, item, target, reference, links, controls }: LessonProps & { controls?: ReactNode }) {
  const jp = language === "japanese";
  return <>
    <span className="desk-label">{join(item.kind, item.level)}</span>
    <h2 className="term" lang={jp ? "ja" : "en"}>{jp && item.reading ? <ruby>{item.title}<rt>{item.reading}</rt></ruby> : item.title}</h2>
    {!jp && item.reading && <p>{item.reading}</p>}
    {item.kind !== "題目" && <p className="meaning">{item.meaning || (reference ? "未提供定義" : "未提供正式釋義")}</p>}
    {item.notes && <p>{item.notes}</p>}
    {!!item.examples.length && <section className="example surface-paper">{item.examples.map((line, i) => <p key={i}>{line}</p>)}</section>}
    {item.target && <button className="quiet" disabled={links.busy} onClick={() => links.item(item.target!)}>查看教材 · {item.target}</button>}
    {target && <section><h3>複習安排</h3><p>到期 {stamp(target.due_at)} · 間隔 {target.interval_days ?? "—"} 天</p>
      <p>複習次數 {target.review_count ?? target.repetitions ?? "—"}{target.last_review_at && " · 上次 " + stamp(target.last_review_at)}</p>
      <p>{reasons(target)}</p></section>}
    {controls}
    <section><h3>來源與版本</h3><p>{item.source || "來源未提供"}</p><small>{reference ? "詞條" : "教材"}編號 {item.id}</small></section>
  </>;
}
