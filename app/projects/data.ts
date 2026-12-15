export interface Stat {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  title: string;
  category?: string;
  tag?: string;
  status?: string;
  description?: string;     // 改為選填，避免群組容器報錯
  highlights?: string[];
  image?: string;
  techStack?: string[];     // 改為選填
  stats?: Stat[];           // 改為選填
  link?: string;
  review?: string;
  filterCategory?: string;
  keyHighlight?: string;
  isGroup?: boolean;
  projects?: Project[];
  highlight?: string;
  imagePosition?: "center" | "top";
}

export const myExpertise = [
  { id: "01", layer: "AI CORE", title: "Python / AI Design", desc: "專精 LLM 應用、神經網路架構與自動化模型整合。", color: "text-indigo-600", bg: "bg-indigo-50 border-indigo-200", icon: "💠" },
  { id: "02", layer: "AUTOMATION", title: "BAT / Shell Scripts", desc: "開發底層自動化腳本與機台排程系統優化。", color: "text-emerald-500", bg: "bg-emerald-50 border-emerald-200", icon: "⚡" },
  { id: "03", layer: "STORAGE", title: "Data Architecture", desc: "PostgreSQL 結構化設計與大規模數據處理邏輯。", color: "text-purple-500", bg: "bg-purple-50 border-purple-200", icon: "📡" },
  { id: "04", layer: "INTERFACE", title: "HTML / Web Design", desc: "基礎前端介面開發與現代化 UI 互動設計。", color: "text-blue-500", bg: "bg-blue-50 border-blue-200", icon: "🎨" },
];

export const featuredProjects: Project[] = [
  {
    id: "ai-deskpet",
    category: "AI 與角色互動",
    title: "AI 互動桌寵系統",
    tag: "Primary Project",
    status: "Active Development",
    description:
      "以 Live2D 為互動載體的 AI 桌寵系統。核心整合了長短期記憶、情緒解析與非同步通訊流程，讓角色回應更具連貫性。",
    techStack: ["FastAPI", "LLM Memory", "Async Pipeline", "WebSocket"],
    image: "/images/Projects/deskpet-example.png",
    stats: [{ label: "Architecture", value: "Async Event-Driven" }],
    link: "/projects/ai-deskpet",
    highlight:
      "自主建立具備記憶分離與狀態延續的後端決策基礎。透過非同步管線解決即時互動斷點，讓系統不僅互動自然，且具備高度可擴充性。"
  },
  {
    id: "pro-systems",
    category: "研究與自動化系統",
    title: "專業實務系統開發",
    isGroup: true,
    // 為群組容器補上基本屬性或確保 Interface 已設為選填
    description: "高效能系統開發與自動化架構實踐。",
    techStack: ["Node.js", "Python", "Docker"],
    stats: [],
    projects: [
      {
        id: "omi",
        title: "Open Market Intelligence",
        tag: "OMI / Market Research",
        description:
          "以台股為核心的市場情報與交易決策研究工作台，整合行情、技術結構、籌碼、基本面與資料品質。",
        image: "/images/Projects/omi-v4-dashboard-radar.png",
        imagePosition: "top",
        link: "/projects/omi",
        techStack: ["Taiwan Market", "Data Freshness", "Decision Core", "Local-first"],
        stats: [
          { label: "Market", value: "Taiwan-first" },
          { label: "Principle", value: "Evidence-first" },
        ],
        highlight:
          "讓每個判斷都能交代資料日期、來源、確認條件、失效條件、主要風險與反證，而不只給出多空結論。",
      },
      {
        id: "report-automation",
        title: "機台日報處理自動化系統",
        description: "把分散的設備資料整理為每日報表。",
        tag: "資料處理與自動化",
        techStack: ["Python", "Pandas ETL", "SMTP API", "Oracle DB"],
        filterCategory: "Automation",
        link: "/projects/daily-report-automation",
        highlight: "將資料整理、報表產出與寄送串成排程流程，減少每天重複的手動整理。"
      }
    ]
  }
];

export const compactProjects: Project[] = [
  { id: "security", title: "校園資安技術刷題平台", filterCategory: "Web", description: "題目、容器環境和自動閱卷的整合紀錄。", techStack: ["CTF", "Docker"], link: "/projects/security-platform" },
  { id: "stock", title: "智慧型股票分析系統", filterCategory: "Data", description: "Python 量化工具。自動抓取數據並生成視覺化報告。", techStack: ["Python", "Pandas", "Matplotlib"] },
  { id: "site", title: "LuluLab 個人網站", filterCategory: "Web", description: "以 Next.js 與 Tailwind 建立公開作品集和工作台預覽。", techStack: ["React", "Next.js", "Vercel"] }
];

export const roadmapData = [
  { icon: "🐳", title: "Docker & 容器化部署", desc: "學習將後端專案與腳本容器化，優化部署流程與穩定度。" },
  { icon: "🧠", title: "LLM 邊緣計算與微調", desc: "優化 AI 桌寵的反饋速度與互動深度。" }
];
