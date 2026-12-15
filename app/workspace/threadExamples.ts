export type Mode = "codex" | "ai";
type Message = { role: string; content: string; at?: string; model?: string };
type EventRow = { title: string; status: string; detail: string };
export type Thread = {
  id: string;
  title: string;
  owner: string;
  model: string;
  context: string;
  draft: string;
  messages: Message[];
  origin: "示例" | "本機" | "快照";
  status?: string;
  events?: EventRow[];
  output?: string;
  resultScope?: string;
  diff?: string;
  scope?: Record<string, string>;
  executionMode?: string;
};

export const presets = ["gpt-6.3-astra/high", "gpt-6.2-sol/high", "gpt-6.2-sol/medium"];
export const aiModels = ["gpt-6-astra", "gpt-6.1-sol", "gpt-6.1-terra", "gpt-6-luna"];

export function blank(mode: Mode, id: string, owner: string): Thread {
  const codex = mode === "codex";
  return {
    id, title: codex ? "新任務" : "新對話", owner, origin: "本機",
    model: codex ? presets[0] : aiModels[0], context: "", draft: "", messages: [],
    executionMode: codex ? "plan" : undefined,
  };
}

export const samples: Record<Mode, Thread[]> = {
  codex: [
    {
      ...blank("codex", "demo-layout", "網站範例"),
      title: "調整閱讀頁的行距", origin: "示例", status: "未執行",
      context: "閱讀頁使用襯線標題，正文保留原字級。請優先考慮窄螢幕。",
      messages: [
        { role: "示例需求", content: "請檢查文章頁的排版，讓長段落在手機上更容易閱讀。" },
        { role: "示例補充", content: "只改正文的行距，保留標題、引用和列表原有的樣式。" },
      ],
      events: [
        { title: "範圍", status: "示例", detail: "article.css · .article-body" },
        { title: "驗證方式", status: "待執行", detail: "比較 390 px 和 1440 px 的段落換行，再檢查清單縮排。" },
      ],
      output: "示例提案：調整正文 line-height，保留原有字級和字重。此差異僅供檢視。",
      diff: "--- article.css\n+++ article.css\n .article-body {\n-  line-height: 1.5;\n+  line-height: 1.85;\n }",
    },
    {
      ...blank("codex", "demo-search", "學習庫範例"),
      title: "整理搜尋驗收條件", origin: "示例",
      context: "比對詞條、讀音和例句。",
      messages: [{ role: "示例需求", content: "列出關鍵字、空查詢、複合篩選與無結果四種情境。" }],
    },
  ],
  ai: [
    {
      ...blank("ai", "demo-walk", "Kuro"), title: "週末散步筆記", origin: "示例",
      context: "主題是散步與攝影。以繁體中文整理，保留地點與時間。",
      messages: [{ role: "示例筆記", content: "想在傍晚沿著河岸散步，拍下夕陽與橋面的倒影。" }],
    },
    {
      ...blank("ai", "demo-reading", "Yuki"), title: "日文閱讀練習", origin: "示例",
      context: "以 N3 文法為主，生字附讀音。",
      messages: [{ role: "示例筆記", content: "今天想練習用「〜たびに」描述旅行回憶。" }],
    },
  ],
};

export function handoff(thread: Thread, includeHistory: boolean) {
  const conversation = includeHistory ? thread.messages : thread.messages.slice(-1);
  return [
    "# " + thread.title, thread.owner, "本機草稿 · 未送出",
    ...Object.entries(thread.scope ?? {}).map(([key, value]) => key + " = " + (value || "未提供")),
    thread.model && "模型偏好 · " + thread.model,
    thread.executionMode && "模式 · " + thread.executionMode,
    thread.context && "上下文\n" + thread.context,
    ...conversation.map(message => message.role + "\n" + message.content),
    thread.draft && "待續接\n" + thread.draft,
  ].filter(Boolean).join("\n\n");
}
