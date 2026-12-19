export const modules = {
  codex: { title: "Codex", sub: "工程任務", action: "工程任務、執行紀錄與續接" },
  japanese: { title: "日文", sub: "Japanese Study Hub", action: "讀音、文法與例句練習" },
  english: { title: "英文", sub: "English Study Hub", action: "單字、片語與 Reference Catalog" },
  ai: { title: "AI Agent", sub: "Kuro / Yuki", action: "管理對話歷史與上下文" },
  omi: { title: "OMI", sub: "Open Market Intelligence", action: "台股行情、自選與技術分析" },
  ola: { title: "OLA", sub: "Open Intel Atlas", action: "新聞查證、公司情報、總經與地圖" },
};

export type ModuleId = keyof typeof modules;
export const moduleIds = Object.keys(modules) as ModuleId[];

export const groups = [
  { label: "工作", name: "Work", ids: ["codex", "ai"] },
  { label: "學習", name: "Study", ids: ["japanese", "english"] },
  { label: "研究", name: "Research", ids: ["omi", "ola"] },
] as const;
