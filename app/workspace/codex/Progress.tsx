import { useState } from "react";
import type { ProgressEvent } from "./status";
import styles from "./codex.module.css";

const labels: Record<string, string> = {
  "job.queued": "任務排隊", "job.interrupted": "任務中斷", "codex.thread.started": "建立對話",
  "conversation.turn.preparing": "準備回合", "codex.turn.started": "開始回合",
  "codex.turn.completed": "回合完成", "codex.turn.interrupted": "回合中斷",
  "codex.turn.cancelled": "取消回合", "codex.turn.failed": "回合失敗",
  "codex.item.started": "開始", "codex.item.completed": "結束", "codex.diff.updated": "差異已更新",
  "codex.approval.requested": "提出審批", "codex.approval.resolved": "審批已處理",
  "codex.approval.recovered": "恢復審批", "codex.request.declined": "請求遭拒",
  "operator.message": "收到訊息", "operator.steered": "收到追加指示", "operator.cancel": "收到取消請求",
  "codex.transport.disconnected": "連線中斷", "conversation.recovery.completed": "對話已同步",
  "conversation.recovery.deferred": "延後同步", "codex.error": "執行錯誤",
  "bridge.event.error": "事件記錄錯誤", "codex.diagnostic.error": "診斷錯誤",
};
const items: Record<string, string> = {
  commandExecution: "命令", fileChange: "檔案變更", agentMessage: "回覆",
  mcpToolCall: "工具呼叫", plan: "計畫", webSearch: "網路搜尋",
};
const statusLabels: Record<string, string> = {
  queued: "排隊中", preparing: "準備中", running: "執行中", awaiting_approval: "等待審批",
  completed: "已完成", interrupted: "已中斷", failed: "失敗", cancelled: "已取消",
};
const clock = new Intl.DateTimeFormat("zh-TW", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function JobStatus({ status, count, compact = false }: {
  status?: string; count?: number | null; compact?: boolean;
}) {
  return <span className={styles.status} data-state={status}>
    {statusLabels[status ?? ""] ?? status ?? "狀態未知"}
    {(!compact || !!count) && <span data-wait={!!count}>待審批 {count ?? "未知"}</span>}
  </span>;
}

export function Scope({ total, running, only, change }: {
  total: number; running: number; only: boolean; change: (value: boolean) => void;
}) {
  return <div className={styles.scope} role="group" aria-label="篩選已載入的任務">
    <button aria-pressed={!only} onClick={() => change(false)}>已載入 {total}</button>
    <button aria-pressed={only} onClick={() => change(true)}>進行中 {running}</button>
  </div>;
}

export function Progress({ events, more = false, demo = false }: {
  events: ProgressEvent[]; more?: boolean; demo?: boolean;
}) {
  // Anchor older pages to their sequence range while the latest page follows new events.
  const pageSize = 40;
  const [anchor, setAnchor] = useState<number>();
  const end = Math.min(anchor ?? events.length, events.length);
  const start = Math.max(0, end - pageSize);
  const newer = end + pageSize;
  return <section className={styles.timeline} aria-label="執行事件">
    <header><h3>執行事件</h3><small>{demo ? "虛構示例" : more ? "正在續讀" : "最新在上"}</small></header>
    {events.length === 0 ? <p>尚無事件</p> : <ol key={anchor ?? "latest"}>
      {events.slice(start, end).reverse().map(e => <li key={e.seq}>
        <time dateTime={e.at ?? undefined} title={e.at ? new Date(e.at).toLocaleString("zh-TW") : undefined}>
          {e.at ? clock.format(new Date(e.at)) : "—"}
        </time>
        <span>{e.item && items[e.item]}{labels[e.type] ?? "其他事件"}</span>
        <small>#{e.seq}</small>
      </li>)}
    </ol>}
    {events.length > pageSize && <div className={styles.pages}>
      <small>#{start + 1}–{end} · 已讀 {events.length} 筆</small>
      <div className="tools">
        {start > pageSize && <button className="quiet" onClick={() => setAnchor(pageSize)}>最早</button>}
        {start > 0 && <button className="quiet" onClick={() => setAnchor(start)}>顯示較早事件</button>}
        {end < events.length && <button className="quiet" onClick={() => setAnchor(newer >= events.length ? undefined : newer)}>較新事件</button>}
        {anchor !== undefined && <button className="quiet" onClick={() => setAnchor(undefined)}>回到最新</button>}
      </div>
    </div>}
  </section>;
}
