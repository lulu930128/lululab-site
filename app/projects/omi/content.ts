export const sectionLinks = [
  { id: "overview", label: "00 / Overview" },
  { id: "questions", label: "01 / Research questions" },
  { id: "workbench", label: "02 / Product workbench" },
  { id: "evidence", label: "03 / Evidence spine" },
  { id: "workflow", label: "04 / Decision flow" },
  { id: "architecture", label: "05 / Architecture" },
  { id: "data-truth", label: "06 / Data truth" },
] as const;

export const releaseFacts = [
  { label: "Product release", value: "OMI 4.0" },
  { label: "Decision contract", value: "omi.decision.v4" },
  { label: "Bounded capabilities", value: "55" },
  { label: "Research radar", value: "Radar v2" },
] as const;

export const researchQuestions = [
  {
    index: "01",
    title: "市場現在處於什麼狀態？",
    description:
      "辨認趨勢、震盪、事件風險與資料不足；先確認證據能回答什麼，再進入敘事。",
  },
  {
    index: "02",
    title: "哪些標的值得進一步研究？",
    description:
      "用 Radar 與自選群組縮小範圍，同時保留候選理由、證據強弱與尚未補齊的缺口。",
  },
  {
    index: "03",
    title: "什麼條件成立才值得行動？",
    description:
      "把確認條件、失效條件、主要風險與反證寫進同一份決策契約，而不是只給多空結論。",
  },
  {
    index: "04",
    title: "這份判斷到底能不能信？",
    description:
      "來源、時間、session、freshness、partial、fallback 與 warnings 都是結果的一部分。",
  },
] as const;

export const productViews = [
  {
    number: "01",
    eyebrow: "Market operating surface",
    title: "Dashboard + Radar",
    description:
      "第一屏不是宣傳首頁，而是每天打開就能工作的市場控制台。大盤狀態、研究雷達、自選群組與更新狀態維持在同一個掃描節奏內。",
    image: "/images/Projects/omi-v4-dashboard-radar.png",
    alt: "OMI 4.0 市場儀表板與 Radar 研究雷達介面",
    note: "首頁承擔的是快速建立今日研究上下文，而不是塞滿所有指標。",
  },
  {
    number: "02",
    eyebrow: "Single-symbol research",
    title: "Stock Research",
    description:
      "單一標的研究把行情、基本面、籌碼、技術結構與風險線索放回同一個研究脈絡，避免在多個工具間失去時間與來源。",
    image: "/images/Projects/omi/stock-research.png",
    alt: "OMI 4.0 個股研究工作台",
    note: "每個面板都保留資料邊界；畫面完整不代表證據已完整。",
  },
  {
    number: "03",
    eyebrow: "Technical structure",
    title: "Professional Chart",
    description:
      "K 線、成交量、結構訊號與區間分析服務同一個研究任務。圖表負責讓訊號可檢查，不把視覺複雜度當成決策品質。",
    image: "/images/Projects/omi/professional-chart.png",
    alt: "OMI 4.0 專業技術圖表介面",
    note: "專業圖表是 evidence surface，不是自動下單終端。",
  },
  {
    number: "04",
    eyebrow: "Evidence-led reasoning",
    title: "Decision Dock",
    description:
      "研究問答與 Decision Dock 讀取同一份後端決策契約，整理情境、確認、失效、風險與反證；最終決定仍由使用者負責。",
    image: "/images/Projects/omi/decision-dock.png",
    alt: "OMI 4.0 研究問答所參考的技術圖表",
    note: "此圖展示研究時參考的技術圖表。AI 協助整理證據，判斷由使用者負責。",
  },
] as const;

export const evidenceSpine = [
  {
    label: "SOURCE",
    title: "來源與責任",
    description: "指出 provider、官方或替代來源，以及來源可以支撐的範圍。",
  },
  {
    label: "SESSION",
    title: "市場時間脈絡",
    description: "保留交易日、盤中／盤後與資料所屬 session，避免把不同時間切片混為一談。",
  },
  {
    label: "FRESHNESS",
    title: "新鮮度",
    description: "呈現最後成功更新、預期節奏與是否 stale，而不是把 HTTP 200 當作資料新鮮。",
  },
  {
    label: "QUALITY",
    title: "品質與缺口",
    description: "partial、missing、fallback 與 warning 不被隱藏，讓使用者知道推論的地板在哪裡。",
  },
  {
    label: "DECISION ROLE",
    title: "證據在判斷中的角色",
    description: "分清支持、反對、待確認或未知，避免把單一訊號直接翻譯成結論。",
  },
] as const;

export const workflowSteps = [
  { number: "01", title: "選擇市場與標的", detail: "建立研究範圍" },
  { number: "02", title: "讀取本機資料與 freshness", detail: "先檢查可用性" },
  { number: "03", title: "必要時執行 bounded refresh", detail: "只補足所需證據" },
  { number: "04", title: "記錄來源、缺口與 warnings", detail: "不隱藏資料限制" },
  { number: "05", title: "組合多面向 capability", detail: "技術・籌碼・基本面・跨市場" },
  { number: "06", title: "產生 Decision v4 契約", detail: "情境・確認・失效・風險・反證" },
  { number: "07", title: "由使用者做最後判斷", detail: "research use only" },
] as const;

export const architectureLayers = [
  {
    index: "03",
    label: "Consumers",
    title: "多個介面，共用同一份事實",
    items: ["Next.js UI", "MCP tools", "Kuro consumer"],
    description: "各介面負責呈現與互動，不各自重新定義市場狀態。",
  },
  {
    index: "02",
    label: "Source of truth",
    title: "市場語意與決策契約的擁有者",
    items: ["FastAPI", "Decision Core", "Freshness Ops", "Market Services"],
    description: "後端擁有 freshness、quality、market semantics 與對外 decision contract。",
  },
  {
    index: "01",
    label: "Local data plane",
    title: "可追蹤、可修復的資料基礎",
    items: ["SQLite + Alembic", "Cache", "Provider adapters", "Scheduler"],
    description: "本機優先保存資料與執行狀態，provider 透過明確 adapter 進入系統。",
  },
] as const;

export const dataTruthStates = [
  {
    label: "CURRENT",
    title: "目前可用",
    meaning: "符合該資料集與市場 session 的更新預期，可用於目前研究上下文。",
  },
  {
    label: "DELAYED",
    title: "延遲",
    meaning: "資料仍可閱讀，但相對預期節奏落後；結論需保留時間差。",
  },
  {
    label: "STALE",
    title: "過期",
    meaning: "已越過可接受新鮮度，不應用來宣稱當前市場狀態。",
  },
  {
    label: "PARTIAL",
    title: "部分完成",
    meaning: "只有部分範圍或欄位可用，缺口必須跟著結果一起被看見。",
  },
  {
    label: "FINALIZED",
    title: "已定稿",
    meaning: "資料已完成該 session 的正式收斂，與 provisional 狀態明確區分。",
  },
  {
    label: "MISSING",
    title: "缺失",
    meaning: "沒有足夠證據；未知不被替換成 0，也不被包裝成中性訊號。",
  },
] as const;

export const productScope = {
  includes: [
    "以台股為核心，延伸美股、ADR、外匯與區域風險上下文",
    "把行情、技術、籌碼、基本面、跨市場與資料品質組成可檢查研究流程",
    "讓 UI、HTTP、SSE、MCP 與其他 consumer 共用後端契約",
    "保留來源、時間、freshness、partial、fallback、warnings 與反證",
  ],
  excludes: [
    "不是自動交易或下單系統",
    "不把 AI 摘要當成市場真相",
    "不以假資料填補 provider 缺口",
    "不讓 frontend 成為第二套市場語意後端",
  ],
} as const;
