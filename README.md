# 課時整理

純前端 GitHub Pages 工具。檔案只在瀏覽器記憶體處理，不上傳、不儲存。

## 操作
選擇校如雲 .xls/.xlsx → 預覽 → 複製 → Google Sheets 選取起始格，以 Ctrl+Shift+V 貼上。每組佔八欄，組間空一欄。預設含標題，可取消。

## 結構
- js/models：欄位轉換、分組、排序與輸出
- js/views：DOM 與訊息
- js/controllers：操作流程
- js/services：Excel 讀取、剪貼簿
- css：畫面樣式
- vendor：SheetJS CE 0.18.5（Apache-2.0）

## 整理規則
以完整班級名稱分組；顯示名稱取第一個連字號之前的文字。老師若有英文後綴則顯示英文名，否則保留原名。使用上課時間而非點名時間；按日期與開始時間排序。時長以起訖時間計算；保留課表備註；重複紀錄保留並提醒。無法辨識的紀錄會阻止輸出，避免遺漏。只處理來源資料，不推算未上課紀錄。跨午夜課程暫不支援。

## 本機開啟
在資料夾執行 `python -m http.server 8000`，開啟 http://localhost:8000 。

## GitHub Pages
合併到 main 後，Repository Settings → Pages → Deploy from a branch → main / (root) → Save。網址預期為 https://jemappellecoco.github.io/class-hours-organizer/ 。

## 驗證
執行 npm test。測試涵蓋排序、時間計算、並排欄位與無效資料。

## 依老師分開
預設不勾選，維持學生／課程分組。勾選後，同一課程依來源老師全名拆組，保留日期順序；不同課程不合併。預覽、複製與可選合計同步更新。

## 自訂老師分表
選擇「自訂老師分表」，讀檔後會列出完整老師名稱，各自指定表一、表二等。同表老師合併按日期排序；不同學生／課程仍分開。表格按指定編號排列，空表不輸出。切換模式保留目前分表設定，重新選檔則重設。
