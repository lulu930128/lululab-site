# LULULAB

**Personal Digital Lab — 個人數位實驗室**

把作品展示、資料研究、語言學習與 AI 互動整理在同一個可探索的網站。LULULAB 不只記錄做過什麼，也用實際介面展示這些想法如何運作。

*A personal portfolio and interactive playground for software engineering, data visualization, AI interfaces, and language learning.*

[**瀏覽網站**](https://lululab-site.vercel.app/) · [**探索工作台**](https://lululab-site.vercel.app/workspace) · [作品集](https://lululab-site.vercel.app/projects) · [Wine Atlas](https://lululab-site.vercel.app/lifestyle/cellar/wine-atlas)

[![LULULAB 工作台：工程、學習與研究應用](public/images/main/focus/site-cover.png)](https://lululab-site.vercel.app/workspace)

## Interactive Workspace｜互動工作台

六個應用呈現不同領域的資訊與操作流程，皆可直接使用訪客示例體驗。

| 應用 | 可以探索什麼 |
| --- | --- |
| [OMI · Open Market Intelligence](https://lululab-site.vercel.app/workspace/omi) | 台股行情、K 線與技術指標、自選群組、Radar 掃描與多週期價格地圖 |
| [OLA · Open Intel Atlas](https://lululab-site.vercel.app/workspace/ola) | 地區與領域新聞、公司情報、總經日曆、事件地圖與來源查閱 |
| [Codex · Engineering Workspace](https://lululab-site.vercel.app/workspace/codex) | 工程任務時間線、執行進度、結果與檔案差異、後續指令草稿 |
| [AI Agent](https://lululab-site.vercel.app/workspace/ai) | 角色切換、對話歷史、上下文整理與草稿匯出 |
| [Japanese Study Hub](https://lululab-site.vercel.app/workspace/japanese) | JLPT 級別詞彙、文法、例句、讀音及詞義練習 |
| [English Study Hub](https://lululab-site.vercel.app/workspace/english) | 英文單字與片語、複習流程、Reference Catalog 詞義及來源查閱 |

## Interface Showcase｜介面展示

| 市場研究 · OMI | AI 對話工作面 |
| :---: | :---: |
| [![以示例行情呈現的 K 線與技術分析介面](public/images/Projects/omi/professional-chart.png)](https://lululab-site.vercel.app/workspace/omi) | [![AI 對話筆記與上下文示例](public/images/Projects/deskpet-example.png)](https://lululab-site.vercel.app/workspace/ai) |
| 多週期圖表、指標與行情資訊 | 角色對話、歷史搜尋與草稿編輯 |

[深入了解 OMI 的作品展示](https://lululab-site.vercel.app/projects/omi)

## Beyond the Workspace｜作品與生活

- [**Projects**](https://lululab-site.vercel.app/projects) — 自動化、AI 桌寵、市場研究與資安平台作品。
- [**Language**](https://lululab-site.vercel.app/language) — 語言學習紀錄與筆記。
- [**Experience**](https://lululab-site.vercel.app/experience) — 旅行、遊戲與生活探索。
- [**Wine Atlas**](https://lululab-site.vercel.app/lifestyle/cellar/wine-atlas) — 以互動地圖探索葡萄酒產區與品飲紀錄。

## Tech Stack｜技術設計

| 層級 | 技術 |
| --- | --- |
| Framework & UI | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 |
| Data visualization | Lightweight Charts · D3 Geo |
| Interaction | Framer Motion · 可重用 UI 元件 |
| Delivery | Static export · 獨立建置與部署 |

展示版使用 Next.js App Router，依頁面與應用拆分元件。資料圖表、互動介面和示例資料可以獨立在瀏覽器執行。

## Getting Started｜本機試用

需要 **Node.js 20.9+** 與 npm。不需要額外 API 金鑰或私人服務。

```bash
git clone https://github.com/lulu930128/lululab-site.git
cd lululab-site
npm ci
npm run dev
```

開啟 [http://localhost:3001](http://localhost:3001)。

若要產生獨立的靜態網站：

```bash
npm run build
python -m http.server 4173 --bind 127.0.0.1 --directory out
```

開啟 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

## About This Repository｜公開版範圍

本 Repository 是 LULULAB 的獨立展示版，保留公開頁面、可互動介面與示例資料。行情與情報為示例，非即時研究資料；對話、答題與草稿僅在目前畫面處理，重新整理後重設。

私人資料、登入實作及服務端整合不包含在公開版本中。這不影響展示版的獨立建置與互動體驗。
