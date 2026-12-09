# 地點天氣看板

給一般使用者隨時查看的天氣網頁：各地點的即時觀測、雷達未來 1 小時降水、三天逐時與一週預報。

- 資料來源：中央氣象署開放資料，由 Supabase 專案 weather-lab 排程抓取。
- 網頁只呼叫唯讀函式 `public_dashboard()`（現況與預報）和 `public_accuracy()`（預報準確度彙總），使用可公開的 publishable key；氣象署授權碼只放在伺服器端。
- 地點不寫死：依資料庫 `sites` 表中 `active` 的地點自動顯示，名稱用 `display_name`、排序用 `sort_order`。
- 預報是對未來的估計，實際天氣可能不同。
