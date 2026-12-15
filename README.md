# 樂世界音樂｜GitHub Pages 網站

這是一套純前端靜態音樂網站，使用 HTML、CSS、JavaScript，可免費部署至 GitHub Pages。

## 1. 本機預覽
1. 解壓縮本專案。
2. 以瀏覽器開啟 `index.html`。
3. 建議使用 Chrome、Edge 或 Firefox 最新版本。

## 2. 加入 MP3 歌曲
1. 將合法持有或已取得授權的 MP3 檔案放入 `assets` 資料夾。
2. 開啟 `data.js`。
3. 找到 `tracks` 陣列，將歌曲的 `audio` 欄位填入相對路徑，例如：
   ```js
   audio: "assets/my-song.mp3"
   ```
4. 修改歌曲名稱、藝人、專輯、曲風與長度。
5. 儲存並重新整理網站。

也可以在管理後台新增歌曲並貼上可公開存取的 MP3 網址。注意：管理後台的新增資料先存在目前瀏覽器；若要讓所有訪客看見，請將匯出的 JSON 內容整理回 `data.js`，再重新部署。

## 3. 加入藝人、專輯與 MV
- 藝人：在 `artists` 陣列修改 `name`、`genre`、`bio`、`photo`。
- 專輯：在 `albums` 陣列修改 `title`、`artist`、`year`、`cover`。
- MV：在 `videos` 陣列的 `youtube` 填入 YouTube 影片網址或 11 碼影片 ID。
- 圖片建議使用公開可存取的 HTTPS 圖片網址；也可把圖片放在 `assets`，再使用例如 `assets/artist.jpg`。

## 4. 部署到 GitHub Pages
1. 登入 https://github.com/ 並建立新的 Public repository，例如 `world-music`。
2. 將本資料夾內所有檔案與 `assets` 資料夾上傳到 repository 根目錄。
3. 進入 repository 的 **Settings → Pages**。
4. 在 **Build and deployment** 選擇 **Deploy from a branch**。
5. Branch 選 `main`，資料夾選 `/(root)`，按 **Save**。
6. 等待 GitHub Pages 部署完成，網址通常為：
   `https://你的GitHub帳號.github.io/world-music/`

若使用者名稱或 repository 名稱不同，網址會依 GitHub 顯示為準。

## 5. 會員登入與資料儲存的重要限制
本版本的登入是「前端體驗帳號」：登入狀態、收藏與後台資料使用瀏覽器 `localStorage` 保存。沒有伺服器端驗證、密碼雜湊、跨裝置同步或雲端資料庫，因此不可用於正式會員、付費、個資或交易服務。

若要正式上線會員系統，需串接 Firebase Authentication / Supabase Auth 等身份驗證服務與資料庫，並設定安全規則。管理後台目前沒有伺服器端權限控管，公開網站上的管理入口不應視為安全的正式後台。

## 6. 音樂檔案與流量
GitHub Pages 適合網站程式與少量圖片，不建議當作大量 MP3 串流主機。正式營運時，音檔建議放在具備授權、頻寬與存取控制的物件儲存或音訊 CDN。請確認所有音樂、照片及影片均有合法公開與播放權利。

## 專案檔案
- `index.html`：網站結構
- `styles.css`：視覺與響應式版面
- `data.js`：示範歌曲、藝人、專輯與影片資料
- `app.js`：播放器、搜尋、會員示範、管理功能
- `assets/`：放置 MP3 與圖片
