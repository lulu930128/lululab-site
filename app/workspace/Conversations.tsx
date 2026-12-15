"use client";

import { useRef, useState } from "react";
import { emptyEvents, draftHelp } from "./editorText";
import { ThreadImport } from "./snapshotImport";
import { LocalView, useTabState } from "./local";
import { aiModels, blank, handoff, presets, samples, type Mode, type Thread } from "./threadExamples";

import { Scope, JobStatus, Progress } from "./codex/Progress";
import { active } from "./codex/status";

function reviewSample(thread: Thread) {
  return thread.origin === "示例" && thread.id === "demo-search";
}

type Panel = "對話" | "執行細節" | "結果與差異" | "上下文";
type Book = { threads: Thread[]; current: string };

function Timeline({ thread, update, mode }: {
  thread: Thread;
  update: (patch: Partial<Thread>) => void;
  mode: Mode;
}) {
  const codex = mode === "codex";
  const panels: Panel[] = codex ? ["對話", "執行細節", "結果與差異", "上下文"] : ["對話", "上下文"];
  const [panel, setPanel] = useState<Panel>("對話");
  const [history, setHistory] = useState(true);
  const [notice, setNotice] = useState("");
  const composer = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const locked = codex && thread.origin === "快照";
  const models = codex ? presets : aiModels;
  const saved = thread.messages.filter(m => m.role === "我的草稿");
  const summary = handoff(thread, history);

  function append() {
    const content = thread.draft.trim();
    if (!content) return;
    const first = !thread.messages.length && ["新任務", "新對話"].includes(thread.title);
    update({
      title: first ? Array.from(content).slice(0, 28).join("") : thread.title,
      messages: [...thread.messages, { role: "我的草稿", content, model: thread.model, at: new Date().toLocaleString("zh-TW") }],
      draft: "",
    });
    setNotice("已加入本機草稿，未送出。");
    requestAnimationFrame(() => {
      if (log.current) log.current.scrollTop = log.current.scrollHeight;
      composer.current?.focus();
    });
  }

  function reviseLast() {
    const last = thread.messages.at(-1);
    if (last?.role !== "我的草稿" || thread.draft) return;
    update({ draft: last.content, messages: thread.messages.slice(0, -1) });
    setNotice("正在修改最後一則草稿。");
    composer.current?.focus();
  }

  function resume() {
    setPanel("對話");
    setNotice("沿用此對話與上下文，僅編輯本機草稿。");
    requestAnimationFrame(() => composer.current?.focus());
  }

  function download() {
    const url = URL.createObjectURL(new Blob([summary], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = mode + "-draft.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <article className="thread surface-porcelain">
      <div className="thread-heading tools">
        <div>
          <small>{thread.origin} · {thread.owner} · {reviewSample(thread) ? "虛構待審批" : thread.status || "未送出"}</small>
          <h2>{thread.title || "未命名"}</h2>
        </div>
        <button className="tool" onClick={resume}>續接草稿</button>
      </div>
      <div className="desk-tabs">
        {panels.map(label => <button key={label} onClick={() => setPanel(label)} aria-pressed={panel === label}>{label}</button>)}
      </div>
      {panel === "對話" && (
        <>
          <div className="transcript" ref={log} aria-label="對話紀錄">
            {thread.messages.length === 0 && <p className="desk-notice">輸入第一則{codex ? "任務需求" : "訊息"}，在本機整理後可從「上下文」匯出。</p>}
            {thread.messages.map((m, index) => (
              <section key={index} className={m.role === "我的草稿" ? "message own" : "message"}>
                <small>{m.role}　{m.model}　{m.at}</small>
                <p>{m.content}</p>
                {m.role === "我的草稿" && index === thread.messages.length - 1 && !thread.draft &&
                  <button className="quiet edit-draft" onClick={reviseLast}>重新編輯</button>}
              </section>
            ))}
          </div>
          <div className="composer">
            <div className="tools">
              <label>模型偏好
                <select value={thread.model} disabled={locked} onChange={e => update({ model: e.target.value })}>
                  {![...models].includes(thread.model) && <option value={thread.model}>{thread.model || "原設定未提供"}</option>}
                  {models.map(model => <option key={model}>{model}</option>)}
                </select>
              </label>
              {codex && <label>模式
                <select disabled={locked} value={thread.executionMode} onChange={e => update({ executionMode: e.target.value })}>
                  {locked && <option value={thread.executionMode}>{thread.executionMode || "未提供"}</option>}
                  {!locked && <><option value="plan">分析計畫</option><option value="workspace_write">工作區修改</option></>}
                </select>
              </label>}
              <button className="quiet" onClick={() => setPanel("上下文")}>上下文 · {thread.messages.length} 則</button>
            </div>
            <textarea ref={composer} value={thread.draft} rows={3} aria-label="訊息草稿"
              placeholder={codex ? "描述需求、限制與驗收條件…" : "寫下想和 " + thread.owner + " 討論的內容…"}
              onChange={event => { update({ draft: event.target.value }); setNotice(""); }}
              onKeyDown={e => { if (!e.nativeEvent.isComposing && e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); append(); } }} />
            <div className="tools">
              <small role="status">{notice || (thread.origin === "快照" ? "快照僅存於畫面，離開前請匯出" : codex ? "本機編輯 · 不會派工或執行指令" : "本機編輯 · 不會送出或產生 AI 回覆")}</small>
              <button className="action push" disabled={!thread.draft.trim()} onClick={append}>加入草稿</button>
            </div>
          </div>
        </>
      )}
      {panel === "執行細節" && (
        <div className="inspector">
          {reviewSample(thread) ? <>
            <h3>虛構示例 · 等待審批</h3>
            <p>示例待審批 1 筆，實際審批在 Codex Bridge 處理。</p>
            <Progress demo events={[
              { seq: 1, type: "job.queued", at: null },
              { seq: 2, type: "codex.turn.started", at: null },
              { seq: 3, type: "codex.approval.requested", at: null },
            ]} />
          </> : <h3>{thread.origin} · {thread.status || "尚未派工"}</h3>}
          <p>{thread.owner}　{thread.model}　{thread.executionMode}</p>
          {Object.entries(thread.scope ?? {}).map(([key, value]) => <p key={key}>{key}　{value || "未提供"}</p>)}
          {thread.events?.length ? thread.events.map((event, i) => (
            <details className="surface-metal" key={i} open={i === 0}>
              <summary>{event.title}　·　{event.status}</summary>
              <pre>{event.detail || "沒有附加內容"}</pre>
            </details>
          )) : !reviewSample(thread) && <p>{emptyEvents}</p>}
        </div>
      )}
      {panel === "結果與差異" && (
        <div className="inspector">
          <h3>{thread.origin} · {thread.resultScope || "結果"}</h3>
          <p>{thread.output || "無可供檢視的執行結果。"}</p>
          <h3>檔案差異</h3>
          <pre className="surface-paper">{thread.diff || "尚無差異紀錄。"}</pre>
        </div>
      )}
      {panel === "上下文" && (
        <div className="inspector">
          {!codex && thread.scope && <p>歷史 {thread.id}　上下文 {thread.scope.context_id || "未提供"}</p>}
          <label>標題<input value={thread.title} onChange={e => update({ title: e.target.value })} /></label>
          {codex && !locked && <label>專案名稱<input value={thread.owner} onChange={e => update({ owner: e.target.value })} /></label>}
          <label>背景與限制<textarea value={thread.context} rows={4} onChange={e => update({ context: e.target.value })} /></label>
          <label><input type="checkbox" checked={history} onChange={e => setHistory(e.target.checked)} /> 匯出時包含整段對話，取消則僅含最後一則與編輯中的內容</label>
          <p>本機草稿 {saved.length} 則 · {summary.length} 字元</p>
          <details><summary>預覽匯出文字</summary><pre>{summary}</pre></details>
          <div className="tools">
            <button className="action" onClick={download}>匯出草稿</button>
            <button className="tool" onClick={resume}>繼續編輯</button>
          </div>
        </div>
      )}
    </article>
  );
}

function Notebook({ mode }: { mode: Mode }) {
  const codex = mode === "codex";
  const [book, save, warning] = useTabState<Book>(mode, { threads: samples[mode], current: samples[mode][0].id });
  const [snapshot, setSnapshot] = useState<Thread | null>(null);
  const [revision, setRevision] = useState(0);
  const [query, setQuery] = useState("");
  const [showList, setShowList] = useState(false);
  const thread = snapshot ?? book.threads.find(t => t.id === book.current)!;
  const [onlyActive, setOnlyActive] = useState(false);
  const running = (t: Thread) => reviewSample(t) || active(t.status);
  const visible = book.threads.filter(t => (!onlyActive || running(t)) && (codex || t.owner === thread.owner)
    && [t.title, t.owner, ...t.messages.map(m => m.content)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  function open(next: Book) {
    save(next);
    setQuery("");
    if (onlyActive && !next.threads.some(t => t.id === next.current && running(t))) setOnlyActive(false);
    setShowList(false);
  }

  function create(owner: string) {
    const next = blank(mode, crypto.randomUUID(), owner);
    open({ current: next.id, threads: [next, ...book.threads] });
  }

  function chooseRole(owner: string) {
    const previous = book.threads.find(t => t.owner === owner);
    if (previous) open({ ...book, current: previous.id });
    else create(owner);
  }

  function discard() {
    if (!window.confirm("清除此筆本機紀錄與草稿？示例會恢復到最初內容。")) return;
    const original = samples[mode].find(t => t.id === thread.id);
    const threads = original ? book.threads.map(t => t.id === thread.id ? original : t)
      : book.threads.filter(t => t.id !== thread.id);
    const current = original ?? threads.find(t => codex || thread.owner === t.owner) ?? threads[0];
    setRevision(revision + 1);
    open({ threads, current: current.id });
  }

  function update(patch: Partial<Thread>) {
    if (snapshot) setSnapshot({ ...snapshot, ...patch });
    else save({ ...book, threads: book.threads.map(t => t.id === thread.id ? { ...t, ...patch } : t) });
  }

  return (
    <div className="notebook" data-list={showList}>
      <button className="tool list-toggle" onClick={() => setShowList(!showList)}>
        {showList ? "返回對話" : codex ? "任務清單" : "角色與歷史"}
      </button>
      <section className="thread-list surface-porcelain">
        {snapshot ? (
          <>
            <h2>本機快照</h2>
            <p>此處編輯的草稿僅在當前畫面保留。返回清單或離開前，請先從「上下文」匯出。</p>
            <button className="tool" onClick={() => { setSnapshot(null); setShowList(false); }}>清除快照並返回</button>
          </>
        ) : (
          <>
            <div className="tools">
              <h2>{codex ? "任務" : "對話歷史"}</h2>
              <button className="action push" onClick={() => create(codex ? "本機專案" : thread.owner)}>＋ {codex ? "新任務" : "新對話"}</button>
            </div>
            {!codex && <div className="role-switch">
              {["Kuro", "Yuki"].map(owner => <button className="tool" aria-pressed={owner === thread.owner} key={owner} onClick={() => chooseRole(owner)}>{owner}</button>)}
            </div>}
            <input type="search" aria-label="搜尋紀錄" placeholder={codex ? "搜尋任務與訊息" : "搜尋此角色的對話"} value={query} onChange={e => setQuery(e.target.value)} />
            {codex && <Scope total={book.threads.length} running={book.threads.filter(running).length}
              only={onlyActive} change={setOnlyActive} />}
            <div className="thread-rows">
              {visible.map(t => (
                <button key={t.id} aria-pressed={t.id === thread.id} onClick={() => open({ ...book, current: t.id })}>
                  <strong>{t.title || "未命名"}</strong>
                  <small>{t.origin} · {t.owner} · {t.messages.length} 則</small>
                  {reviewSample(t) && <JobStatus status="awaiting_approval" count={1} />}
                </button>
              ))}
              {!visible.length && <p>找不到符合的紀錄。</p>}
            </div>
            <button className="quiet" onClick={discard}>{thread.origin === "示例" ? "重設所選示例" : "刪除所選草稿"}</button>
            <p>{draftHelp}模型選擇僅供整理偏好。</p>
            <ThreadImport mode={mode} load={value => { setSnapshot(value); setShowList(false); }} />
          </>
        )}
        {warning && <p role="alert">{warning}</p>}
      </section>
      <Timeline key={(snapshot ? "file:" : "tab:") + thread.id + ":" + revision} thread={thread} update={update} mode={mode} />
    </div>
  );
}

export default function Conversations({ mode }: { mode: Mode }) {
  return <LocalView><Notebook mode={mode} /></LocalView>;
}
