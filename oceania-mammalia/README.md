# OCEANIA MAMMALIA

大洋洲哺乳動物圖鑑：十大類群、48 種動物。
Node.js + Express + NeDB + Vue 3 + Bootstrap 5 + GSAP ScrollTrigger + Three.js + Leaflet

## 啟動

需要 Node.js 18 以上（到 https://nodejs.org 下載 LTS 版）。

```
npm install     第一次執行，安裝套件
npm start       啟動，然後開啟 http://localhost:3000
```

第一次啟動會自動建立資料庫。要停止時在終端機按 Ctrl + C。

| 指令 | 用途 |
| --- | --- |
| `npm start` | 啟動網站 |
| `npm run seed` | 強制重建動物資料庫（平常改完資料重新啟動就會自動更新） |
| `npm run map` | 先抓好全部動物的目擊地點（約 1 分鐘，請先停止網站再執行） |

## 作業要求對照

| 要求 | 檔案 |
| --- | --- |
| NodeJS、Express | `server.js`、`package.json` |
| NeDB | `server.js`，資料庫檔在 `db/` |
| 響應式網頁 | Bootstrap 5 格線與 `public/css/style.css` 的 `@media` |
| 動態內容：VueJS 連結資料庫 | `public/animals.html` + `js/vue-animals.js`、`public/map.html` + `js/vue-map.js` |
| 滾動視差動畫 GSAP / ScrollTrigger | `public/js/parallax.js` |
| 加分：ThreeJS 模型動畫、檢視與操作 | `public/js/viewer3d.js`、`js/fur3d.js`、`models/*.glb`、`models/*.webp` |
| 加分：Leaflet 地圖檢視與操作 | `public/map.html`、`js/vue-map.js` |

NeDB 使用 `@seald-io/nedb`：原版 `nedb` 已停止維護，在新版 Node.js 會出錯；這是用法相同的維護版。

## API

| 網址 | 內容 |
| --- | --- |
| `GET /api/categories` | 十大類群與數量 |
| `GET /api/animals?cat=diproto&native=true&q=袋鼠` | 篩選與搜尋（參數都可省略） |
| `GET /api/animals/koala` | 單一動物 |
| `GET /api/animals/koala/observations` | 目擊地點；第一次向 iNaturalist 抓取並存進 NeDB，30 天內直接讀資料庫 |

`/js/data.js` 也由伺服器從 NeDB 產生，所以首頁、介紹、對比、測驗的動物內容同樣來自資料庫。

## 修改內容

| 想改什麼 | 檔案（改完重新 `npm start`） |
| --- | --- |
| 動物文字、分類、保育狀態 | `public/js/data.js` |
| 體型、測驗屬性 | `public/js/animal-extra.js` |
| 感官視角的研究數據與來源 | `public/js/vision.js` |
| 照片、叫聲與棲地環境音 | `public/js/media.js`（環境音是 `AMBIENT` 與 `HABITAT_SOUND`） |
| 對比頁場景與去背照 | `public/js/scenes.js`、`public/images/cutouts/` |
| 按鈕樣式 | `public/css/style.css` 的 `.btn-main` |
| 自己的叫聲 | `動物id.mp3` 放進 `public/sounds/`，再把 id 加進 `media.js` 的 `LOCAL_CALLS` |

`models/動物id.glb` 是由實拍照片重建的實體模型（輪廓與立體起伏取自照片，左右鏡射對稱，沒拍到的部位為推算），`models/動物id.webp` 是取自照片的毛色貼圖，兩個檔案要放在一起。毛髮與動作是網頁即時計算的，匯入 Blender 只會看到身體。

## 授權

照片與錄音多數為 CC BY-NC：要標示作者，不能用於商業用途。各頁會自動顯示署名，請保留。目擊資料來自 iNaturalist，地圖底圖來自 OpenStreetMap 與 Esri。棲地環境音為 Wikimedia Commons 與 iNaturalist 的實地錄音。3D 模型由實拍照片重建，沿用該照片的授權。感官視角依視覺研究數據換算（清晰度用 AcuityView 的方法，色彩用視色素模型），是推算的畫面，不等於動物實際的感受。
