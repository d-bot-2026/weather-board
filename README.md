# 地點天氣看板

給一般使用者隨時查看的天氣網頁：各地點的即時觀測、雷達未來 1 小時降水、三天逐時與一週預報。

- 資料來源：中央氣象署開放資料，由 Supabase 專案 weather-lab 排程抓取。
- 網頁只呼叫唯讀函式 `public_dashboard()`（現況與預報）和 `public_accuracy()`（預報準確度彙總），使用可公開的 publishable key；氣象署授權碼只放在伺服器端。
- 地點不寫死：依資料庫 `sites` 表中 `active` 的地點自動顯示，名稱用 `display_name`、排序用 `sort_order`。
- 預報是對未來的估計，實際天氣可能不同。

## 天氣趣味網站

- `fun/`：原來的版本（看板）。
- `fun/sticker/`：第二種版本「天天貼天氣」的預覽，和原版並存。第一眼講一則當天的天氣故事，貼紙是使用者的回答。
  - 資料：`public_fun()`（和原版共用）與 `public_fun_story()`（近 9 天觀測摘要）。
  - 挑故事的規則在 `story.js`，畫面與文字在 `app.js`。早上 7 點前講昨天的故事，7 點後用今天的最低溫，下午 4 點後才用今天的最高溫。
  - 曬衣、火鍋、彩虹的公式兩版各有一份，要改時一起改。
  - 每年要更新 `app.js` 的 `DAYS`（節日與節氣）和 `FEST`（過年期間）。
  - `preview.html`：規劃預覽，給討論用的示意畫面，不讀資料庫。項目與狀態（已上線、正在做、規劃中）在 `preview.js` 的 `STAGES`，功能上線後要改狀態。插圖與色調和正式畫面共用 `art.js`。

## 幫朋友客製的天氣頁「我家氣象台 My Weather Channel」（試作版）

`spot/`：一套程式，每位朋友一個獨立的服務。

| 網址 | 內容 |
| --- | --- |
| `spot/` | 介紹與需求表。送出後自動建立專屬代號與第 1 版 |
| `spot/?u=代號` | 朋友的專屬頁，網址固定，改版後自動換成新版 |
| `spot/?u=代號&v=2` | 預覽還沒上線的版本 |
| `spot/?u=demo-run` | 示範，設定在 `spot/configs/` |
| `spot/?p=地點代碼#n=名稱` | 收件匣連不上時的備用版 |

- 稱呼、代號、設定、版本紀錄、需求與建議都存在 weather-lab（`spot_people`、`spot_versions`、`spot_inbox`），不放進這個公開 repo。公開金鑰只能投遞（`spot_submit`），和用代號讀那一頁的設定（`spot_page`）。
- 服務用 A、B、C 編號，版本用 A1、A2。上線或退回只改 `spot_people.active`。
- 改共用程式時，沒開新欄位的頁面不能跟著變。送 PR 前執行 `node spot/tools/check.mjs origin/main`，會用同一份假資料比對改動前後的畫面。
- 名稱、標誌、色彩、「試作版」字樣都在 `brand.js`。改完執行 `node spot/tools/brand.mjs`，會更新 `index.html` 的標題與分享資訊，並重畫 `icon.png`、`icon-*.png`、`og.png`。標誌是天氣遙控器，使用者可以在頁面上選五種配色（`sky` 預設、`coral`、`lilac`，淺色底的 `mint`、`cloud`），選擇記在手機裡，也會寫進網址的 `?look=`。
- 天氣讀共用介面 `weather_v1`，不另接氣象署。只整理預報數字，不寫自己的天氣研判。
- `app.js` 的 `OFF`（放假日）每年要更新。

設定欄位：

- `places`：1 到 3 個，`g` 鄉鎮代碼（見 `places.js`）、`n` 顯示名稱（8 字內，可省略）。
- `watch`：最多 4 個在意的時段，`n` 名稱、`from`、`to` 小時、`days` 為 `all`、`work`（上班日）或 `off`（放假日）。
- `show`：逐時預報多顯示的欄位，`wind` 風級、`rh` 濕度。
- `note`：頁首的一句話，可省略。
- `lang`：先保留，目前只有 `zh-TW`。

新的客製需求做成新欄位，預設關閉，只在提出的人那一版打開。其他人之後想要時也能用。
