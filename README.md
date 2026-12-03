<div align="center">

# Official髭男dism LIVE ARCHIVE

**收錄 Official 髭男 dism 2012 年至今的公開演出場次與曲目，提供歌曲與場次的雙向極速檢索與離線個人巡演票夾。**

<img src="site/public/og-image.png" alt="Official髭男dism LIVE ARCHIVE 首頁預覽" width="100%">

[![Live Archive](https://img.shields.io/badge/Live%20Archive-Online-d19f00?style=flat-square)](https://higedan-setlist.higedan-live.workers.dev/)
[![PWA](https://img.shields.io/badge/PWA-Offline%20Ready-111111?style=flat-square)](https://higedan-setlist.higedan-live.workers.dev/)

</div>

---

## 這是什麼

**Official髭男dism LIVE ARCHIVE** 是專為 Official 髭男 dism 樂迷打造的靜態優先現場演出檔案庫，完整記錄從 2012 年山陰獨立 Livehouse、日本武道館、Arena 專場到日產體育場的公開演出（涵蓋巡演專場、特別專場、聯合專場、店家活動、音樂祭、學園祭、電視演出與線上直播八大類型）。全站採零後端純靜態架構與 PWA 離線快取，提供繁體中文（`/`）、日文（`/ja/`）、英文（`/en/`）與韓文（`/ko/`）四語系靜態入口與跨語檢索。

## 為什麼需要它

在演唱會前後查閱曲目清單、比對不同場次的限定改編（版本差異），或回顧一首歌從獨立時期至今的演出軌跡時，樂迷往往得在社群貼文與零散筆記間反覆拼湊。本專案以 [LiveFans](https://www.livefans.jp/)、官方巡演特設頁、官方新聞與發行出版物進行一手考證，讓「歌曲 → 歷史場次」與「場次 → 完整曲目清單」都能在單一介面即時互查。

## 你會得到什麼

- **雙模入場與雙向極速檢索**：進站以「總館入場主票券門面」呈現最新巡演與精選導覽，一鍵進入單欄聚焦的檔案庫模式（`#/archive`），並支援 `/` 快捷鍵即時搜尋；可從任何歌曲追查歷年登場場次、版本差異與官方 YouTube／Spotify 雙軌音源舞台（`#/song/:songId`），或從任何場次與巡演檢視完整曲目清單與前場差異（`#/show/:showId`、`#/tour/:unitId`）。
- **官方歷年發行展間（`#/releases`）**：收錄現場影音（Live BD／DVD）與錄音室出版（專輯、EP、單曲、數位單曲），提供實體規格品番、640×640 唱片封套燈箱預覽，以及曲目與現場演出紀錄的雙向跳轉。
- **場地地圖與排行殿堂（`#/map`、`#/ranking`）**：瀏覽日本 47 都道府縣與海外巡演城市足跡、動態巡演路線與場館歷史編年史（`#/venue/:venueName`），以及歷史歌曲總榜 Top 20、專場／音樂祭出勤榜與場館 Top 10 排行榜。
- **離線個人巡演票夾（`#/tickets`）**：純本地儲存（`localStorage`）個人參戰紀錄、座位筆記與現場印章、現場曲庫解鎖圖鑑、540px 生涯成就／紀念明信片 PNG 匯出，以及跨裝置 JSON／轉移碼備份還原。

## 工作方式

所有資料以結構化 JSON 儲存於 `data/`，包含巡演（`tours/`）、獨立事件（`events/`）、歌曲主檔（`songs.json`）、場館座標與簡介（`venues.json`、`venue-profiles.json`）以及官方發行目錄（`discography.json`、`live-releases.json`）。巡演專場採用「共識模板＋場次差異（Diff）」演算法自動比對定番與輪換曲目，並透過 `site/scripts/sync-data.mjs` 編譯為 React + Vite + Tailwind CSS 前端的靜態資料包。全站支援 PWA 離線瀏覽與非阻斷式背景更新通知，個人票夾的打卡紀錄與紀念卡匯出全程於瀏覽器本地運算，不依賴任何後端伺服器。

## 快速開始

直接開啟線上公開檔案庫即可開始檢索與建立個人票夾：

- **線上檔案庫**：[higedan-setlist.higedan-live.workers.dev](https://higedan-setlist.higedan-live.workers.dev/)

### 本地預覽與開發

環境需求：Node.js `>= 22.13.0` 與 `pnpm 11`。

```bash
git clone https://github.com/z82529371/higedan-setlist.git
cd higedan-setlist
pnpm install
pnpm sync
pnpm dev
```

常用驗證指令：

```bash
# 快速內迴圈驗證（oxlint + 四語系檢查 + 不變量測試）
pnpm check:fast

# 完整驗證（Lint、四語系檢查與 pipeline / ui / invariants 測試套件）
pnpm check

# Playwright 瀏覽器端對端測試
pnpm test:e2e
```

更多領域術語、模型規範、產品架構與設計系統請參閱 [`GLOSSARY.md`](./GLOSSARY.md)、[`CONTEXT.md`](./CONTEXT.md)、[`PRODUCT.md`](./PRODUCT.md)、[`DESIGN.md`](./DESIGN.md)、[`CODING_STANDARDS.md`](./CODING_STANDARDS.md) 與 [`docs/adr/README.md`](./docs/adr/README.md)。

## 免責聲明

1. 本專案為歌迷社群獨立整理之非官方、非營利開放原始碼文化檔案庫，與 Official 髭男 dism 及所屬經紀公司無直接隸屬關係。
2. 網站中提及之樂團名稱、商標、歌曲名稱、專輯封面及相關影音資產之著作權均屬 **Official 髭男 dism**、**IRORI Records / PONY CANYON INC.** 及各相關權利人所有。
3. 歷史演出資料僅供歌迷探索、交流與紀念使用；若有場次勘誤或一手佐證提供，歡迎透過 Instagram [@higedan_live](https://www.instagram.com/higedan_live/) 回報。
