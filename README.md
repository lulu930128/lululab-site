# LULULAB 公開展示

從首頁瀏覽作品、語言筆記、旅遊與遊戲，或進入 Wine Atlas 查看產區與品飲紀錄。工作台提供六個合成示例：Codex 任務草稿、AI Agent 對話筆記、日文與英文練習、OMI 行情圖表、OLA 情報閱讀。草稿與答題進度保留在目前畫面，重新整理後重設。

## 本機使用

使用 Node.js 20.9 以上與 npm。在專案根目錄執行 `npm ci`，再以 `npm run dev` 開啟開發站（預設連接埠 3001）。

執行 `npm run build` 產生靜態網站 `out/`。可用靜態主機預覽，例如 `python -m http.server 4173 --bind 127.0.0.1 --directory out`。開啟 http://127.0.0.1:4173/ 。Wine Atlas 的 JSON 與地圖隨站提供。外部作品、社群與影片由訪客自行開啟。
