import { nextFocus } from "./edition";
export const categories = [
  {
    title: "作品與系統",
    description: "AI 桌寵、市場情報與自動化工具。",
    href: "/projects",
    image: "/images/main/category-projects.jpg",
    tags: ["Systems", "AI Design", "Automation"],
  },
  {
    title: "語言筆記",
    description: "遊戲裡的日文表達與技術英文。",
    href: "/language",
    image: "/images/main/category-language.png",
    tags: ["Japanese", "Grammar"],
  },
  {
    title: "旅遊與遊戲",
    description: "旅途相片、遊戲短評和喜歡的故事。",
    href: "/experience",
    image: "/images/main/category-experience.jpg",
    tags: ["Travel", "Collection", "Review"],
  },
  {
    title: "關於 Lulu",
    description: "我的工作、興趣與創作習慣。",
    href: "/about",
    image: "/images/main/category-about.png",
    tags: ["Identity", "Roadmap"],
  },
];

export const currentFocusData = [
  {
    id: "quest-build",
    title: "個人網站整理與建置",
    icon: "🛠️",
    summary: "整理首頁架構與後續子頁內容，逐步建立完整的作品入口。",
    current: "整合公開頁面導覽，並提供六個工作台模組的介面預覽。",
    next: nextFocus,
    stage: "首頁整理中",
    image: "/images/main/focus/site-cover.png",
  },
  {
  id: "quest-deskpet",
  title: "AI 桌寵系統優化",
  icon: "🤖",
  summary: "持續修整桌寵展示、互動體驗與作品呈現方式。",
  current: "目前先以展示版本為主，優先整理內容呈現、互動體驗與作品說明。",
  next: "後續補充系統架構、使用情境、展示截圖與開發紀錄。",
  stage: "展示優化中",
  image: "/images/Projects/deskpet-example.png",
  },
  {
    id: "quest-learn",
    title: "日文 N3 持續學習",
    icon: "🧠",
    summary: "維持文法、單字與閱讀訓練，穩定累積日文能力。",
    current: "目前以 N3 文法、單字與閱讀理解作為主要累積方向，維持穩定的學習節奏。",
    next: "後續會再結合作品閱讀、輸出練習與更高程度內容，慢慢往上銜接。",
    stage: "穩定累積中",
    image: "",
  },
];

export const equipments = [
  {
    icon: "🍷",
    title: "Cellar",
    desc: "Wine Atlas",
    detail: "把喝過的酒變成探索地圖",
    href: "/lifestyle/cellar/wine-atlas",
  },
  {
    icon: "☕",
    title: "Coffee",
    desc: "Brewing",
    detail: "日常精神糧食",
    href: "#",
  },
  {
    icon: "🍵",
    title: "Tea",
    desc: "Aroma",
    detail: "感受茶葉舒展的平靜時刻",
    href: "#",
  },
  {
    icon: "⌨️",
    title: "Tech Gears",
    desc: "Devices",
    detail: "桌面設備收藏",
    href: "#",
  },
];
