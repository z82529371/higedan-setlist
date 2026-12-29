---
name: Official髭男dism LIVE ARCHIVE
description: Official HIGE DANDISM 現場演出與曲目雙向檔案庫
colors:
  primary: "#d19f00"
  primary-ink: "#000000"
  neutral-bg: "#e6e6e6"
  surface: "#ffffff"
  text-primary: "#000000"
  text-muted: "#6b6366"
  border-line: "#bdbebe"
  tag-request: "#d9261c"
  tag-unreleased: "#4b3869"
  tag-premiere: "#8a5a0a"
  tag-solo: "#0e7a66"
typography:
  display:
    fontFamily: "'M PLUS Rounded 1c', 'Zen Kaku Gothic New', 'Noto Sans TC', sans-serif"
    fontSize: "clamp(1.5rem, 3.5vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.2
  headline:
    fontFamily: "'M PLUS Rounded 1c', 'Zen Kaku Gothic New', 'Noto Sans TC', sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Noto Sans TC', 'Zen Kaku Gothic New', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "'Noto Sans TC', 'Zen Kaku Gothic New', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  none: "0px"
  xs: "2px"
  sm: "3px"
  md: "4px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-tab-active:
    backgroundColor: "{colors.text-primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
  button-tab-inactive:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
  pill-filter-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.md}"
    padding: "6px 14px"
  pill-filter-inactive:
    backgroundColor: "{colors.neutral-bg}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "6px 14px"
  card-slip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "46px 26px 24px"
---

# Design System: Official髭男dism LIVE ARCHIVE

## Overview

**Creative North Star: "The Stage Monitor Setlist"（舞台音箱上的實體歌單）**

本系統以 Official 髭男 dism 巡演現場的「真實實體歌單（Setlist Slip）」為核心靈感。它重現了貼在舞台監聽音箱上的那張由工作人員親手固定、經過整場演出洗禮的白紙歌單：厚磅實體白紙、以金黃紙膠帶（Masking Tape）微角度斜貼固定、實體墨黑印刷邊界，以及帶著 1° 隨機微傾角標記的演出特徵彩色便簽。整體介面既有高保真歷史文獻的莊嚴感，又充滿搖滾樂團演出的現場生命力。

在美學哲學上，本系統嚴格遵循官網 `service.css` 之配色基調，全面拒絕虛浮無機的「現代 SaaS 儀表板風」（如柔焦模糊陰影、天藍色主色調、無差別 8px 大圓角）。取而代之的是明確的物理分層：以淺灰印刷用紙（#e6e6e6）為底，承托出墨黑描邊（1.5px border）的純白票券卡片（#ffffff），並施以硬邊無模糊位移投影（5px 5px 0）。所有的視覺語彙皆在服務「極速雙向檢索」與「高密度演出資料的絕對易讀性」。

**Key Characteristics:**
- **舞台實體質感**：紙膠帶貼附（Masking Tape）、微傾角便利貼（Tilted Cards）與硬邊位移投影（Zero-Blur Hard Cast Shadows）。
- **官方黑金對比**：以灰紙底襯托純白卡片，點綴官方標誌金（#d19f00）與墨黑（#000000），視覺權重層次分明。
- **單欄聚焦流動**：維持 `max-w-[960px]` 單一垂直視窗滾動，零多餘視窗切換，膠囊分層導航直觀流暢。
- **嚴謹演出色彩編碼**：以四色低飽和專屬特徵色區分點歌（紅）、未發行（夜紫）、初披露（琥珀棕）與自彈自唱（松綠）。

## Colors

以官網 `higedan.com` 配色系統為基準，結合巡演現場物料質感的 Stage Craft 色彩體系。

### Primary
- **Stage Gold (舞台標誌金)** (#d19f00): 官方主標誌與選取焦點色，用於膠帶（Tape）、作用中膠囊、焦點框選（Focus Ring）、文字選取反白以及懸停高光。

### Neutral
- **Body Paper (灰紙底色)** (#e6e6e6): 全站基礎背景，營造略帶暖調的實體印刷紙張底質。
- **Ticket White (票根白)** (#ffffff): 核心資料卡片與票券的底色，提供最高對比度的閱讀平面。
- **Printing Ink (印刷墨黑)** (#000000): 主標題、卡片描邊（1.5px）、活動標題與作用中主導航頁籤。
- **Warm Pencil Gray (暖鉛灰)** (#6b6366): 次要中繼資訊、日期、場館城市與場次備註，確保 WCAG AA 4.5:1 對比度。
- **Divider Line (分界灰線)** (#bdbebe): 區塊分隔線、非作用中按鈕邊框。

### Semantic Accents (演出特徵色)
- **Request Stamp Red (點歌紅)** (#d9261c): 標記現場點歌（Request），伴隨專屬淺紅底襯 (#fbe9e6)。
- **Unreleased Night Purple (未發行夜紫)** (#4b3869): 標記地下時期或未正式發行曲目，伴隨淡紫底襯。
- **Premiere Amber (新歌琥珀棕)** (#8a5a0a): 標記該巡演初登場之新歌／首唱，伴隨淡琥珀底襯 (#fffdf5)。
- **Acoustic Pine Green (自彈自唱松綠)** (#0e7a66): 標記主唱藤原聰自彈自唱（弾き語り），伴隨淡綠底襯 (#f2fbf8)。

### Named Rules
**The Gold Accent Reserve Rule.** 舞台金僅用於具有操作焦點、目前選中或膠帶裝飾的關鍵節點，在任何單一檢視視窗中佔比不超過 10%，維持金色的稀有與指引性。
**The Zero-Blur Contrast Rule.** 所有色彩過渡與投影皆維持清晰邊界，禁止使用擴散模糊彩色光暈（Glow），確保在各類螢幕下皆具備鋒利的清晰度。
**The Theme Ink Pairing Rule.** 主題色實心底（`bg-band`、`bg-tape`、`bg-pool`，包含 `hover:`／`active:`／`group-hover:` 狀態）上的文字與數字一律使用 `text-band-ink`，由主題配對自動切換黑白；禁止在這些實心底上固定使用 `text-ink`、`text-paper`、`text-white` 或 `text-black`。半透明主題色底（`bg-band/15`、`bg-tape/30`、`bg-tape-tint` 等壓在紙色上）維持 `text-ink`。

## Typography

**Universal Label/Mono Font (All Locales):** "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace

**Locale-Isolated Font Stacks (ADR-0112):**
- **Japanese (`ja`):**
  - **Display:** "M PLUS Rounded 1c", "Zen Kaku Gothic New", sans-serif
  - **Body:** "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic", sans-serif
- **Traditional Chinese (`zh-TW`):**
  - **Display:** "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif
  - **Body:** "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif
- **Korean (`ko`):**
  - **Display & Body:** "Pretendard", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif
- **English (`en`):**
  - **Display & Body:** "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif

**Character:** 標題在日語採用圓黑體展現 Official 髭男 dism 流行爵士的親和與現場周邊質感；繁體中文與韓文採用極清晰的思源家族與現代無襯線體，杜絕 CJK 異體字交叉污染；英語介面採用溫潤幾何質感的 Plus Jakarta Sans；序號與統計數字則跨語言堅守等寬字型（`IBM Plex Mono`），帶來專業演出工程清單的秩序感。

### Hierarchy
- **Display** (800, clamp(1.5rem, 3.5vw, 2.25rem), line-height 1.2): 頁面大標題與巡演全名，沉穩厚實。
- **Headline** (700, 1.25rem, line-height 1.3): 場次日期、歌曲大名、次級分類區塊抬頭。
- **Title** (600, 1rem, line-height 1.4): 曲目清單中的歌曲標題、分組導航抬頭。
- **Body** (400, 0.875rem, line-height 1.5): 場館名稱、演出說明、來源附註，行長維持極佳易讀性（高密度曲目清單與導航膠囊採用 `13px` / `15px` 微調階梯）。
- **Label** (600, 0.75rem, line-height 1.2): 演出曲序（M01、EN1）、演出年份、歌曲計數標籤（高密度票根附註與參戰徽章使用 `11px`、`10px`、`9px` 整數像素階梯，禁止使用小數點字級）。

### Named Rules
**The Cue Monospace Rule.** 曲目序號（Cue Number，如 `M01`、`EN1`、`—`）一律強制使用等寬字型（`font-mono`）並開啟表格等寬數字（`tabular-nums`），確保垂直縱列視覺基準線絕對齊平。

## Layout

**佈局架構：單欄聚焦流（Single Column Focus Stream）**
全站桌面與行動端統一限制最大寬度 `max-w-[960px] mx-auto`，整個應用程式僅存在唯一的系統垂直滾動條。頂部提供全域搜尋框與四層平鋪折行膠囊導航（類型 → 年份 → 活動 → 場次），所有篩選項目皆以流式排布呈現。

當清單筆數超過 10 筆或超過 50 筆時，啟動「兩層自適應分段機制（`CHUNK_SIZE = 50`, `PAGE_SIZE = 10`）」：
- 當項目 ≤ 50 筆時：單層 10 筆分頁按鈕（最多 5 顆）。
- 當項目 > 50 筆時：上層為 50 筆大區間按鈕（例如 `1-50`, `51-100`），下層為當前區間內的 10 筆細分頁，徹底消除按鈕牆。

### Named Rules
**The Single Stream Rule.** 嚴禁在主頁面中建立雙欄獨立滾動或內部滾動抽屜。任何操作或跳轉皆平滑滾動至主視圖目標锚點，維持沉浸且不被滾動條割裂的瀏覽體驗。

## Elevation & Depth

本系統排斥數位虛擬柔光，全面採用**物理分層與硬邊位移投影（Physical Layering & Hard Cast Shadows）**。深度由物體在物理空間的真實堆疊所決定：灰紙底是舞台地面，白卡片是票根，而色塊便利貼則是覆貼其上的註記。

### Shadow Vocabulary
- **Slip Hard Shadow** (`box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.14)`): 應用於主要票根容器（`SLIP_ARTICLE`），賦予實體卡片清晰的厚度感。
- **Pill Active Shadow** (`box-shadow: 2px 2px 0 #d5a200`): 應用於作用中的次級膠囊按鈕，創造微突起的實體操作反饋。
- **Pill Dark Shadow** (`box-shadow: 1px 1px 0 #000000`): 應用於單元與場次選中膠囊。
- **Note Card Shadow** (`box-shadow: 4px 6px 0 var(--wash-color)`): 應用於曲目清單中特殊演出的微傾斜便利貼。

### Named Rules
**The Zero-Blur Shadow Rule.** 陰影擴散半徑（Blur Radius）永遠為 `0`。陰影是物理切面的剪影，不是發光二極體的暈染。

## Shapes

幾何輪廓以精準俐落的微圓角為基準，搭配擬物實體物件：
- **容器卡片圓角**: `3px`，極微小的收角，維持專業印刷品的方正質感。
- **特徵便利貼圓角**: `2px`，搭配左側 `7px` 實體色彩邊條（border-l-[7px]），呈現撕下便籤的層次。
- **膠囊按鈕圓角**: 次級分類採用 `4px` 圓角方塊，單元標籤採用全圓角 `9999px`（Pill）。
- **實體紙膠帶（Masking Tape）**: 寬度 `132px`、高度 `26px`，頂部居中懸掛，兩側帶有 `border-dashed` 虛線齒孔撕裂質感，並自帶 `rotate(1.5deg)` 微角度斜貼。

## Components

### Buttons & Tabs
- **主導航標籤（Query Tabs）**: 方正無圓角、全寬網格並列。作用中為墨黑背景（#000000）配白字；非作用中為白卡片底，懸停帶 10% 金色光澤。
- **篩選膠囊（Filter Pills）**: 1.5px 實體框線。作用中為舞台金底（#d19f00）配硬邊陰影；非作用中為灰紙底配墨黑字，懸停轉淡金色。

### The Stage Setlist Slip & Archival Ledger (舞台歌單票根與典藏冊)
- **單一實體票根（`SLIP_ARTICLE`：`ShowSlip`、`SongSlip`、`TourSlip`、`VenueSlip`）**: 純白背景、1.5px 墨黑外框、3px 微圓角、硬邊 5px 位移投影；頂部正中央貼附金色紙膠帶（`SLIP_TAPE`），並留出 46px 空間容納膠帶。
- **獨立典藏冊頁面（`LEDGER_ARTICLE`：`RankingPage`、`ReleasesPage`、`TicketBookPage`）**: 維持相同 1.5px 墨黑外框、3px 微圓角與硬邊投影，但移除中央紙膠帶與頂部額外留白，與單場歌單做出結構層級區隔。

### Tilted Note Cards (特殊曲目便簽卡)
- **外觀**: 針對點歌、新歌、自彈自唱及未發行曲，各自帶有特定的微傾角（-1.2deg 至 1.1deg）、左側 7px 粗色帶與淡色底襯，猶如手寫便簽浮貼於歌單之上。

### Global Search Box (全域檢索框)
- **外觀**: 粗 2px 墨黑輪廓、純白底色、聚焦時呈現 2px 舞台金光圈。
- **待選下拉選單**: 懸浮於搜尋框正下方，以 🎵 歌曲、🎤 演出、📍 場地三組分組列表展示，支援全鍵盤巡覽（上下方向鍵、Enter、Escape）。

## Do's and Don'ts

### Do:
- **Do** 嚴格保持單欄聚焦流（`max-w-[960px]`），確保全頁面僅有單一垂直滾動軸。
- **Do** 堅持使用無模糊硬邊陰影（`Xpx Ypx 0`），維持實體印刷與工作票券的物理質感。
- **Do** 曲序號碼必須使用等寬字型（`font-mono`）與表格數字（`tabular-nums`）對齊。
- **Do** 大量資料（>50 筆）時務必採用兩層式分段分頁，防止按鈕牆產生。

### Don't:
- **Don't** 使用任何 SaaS 慣用的彩色模糊發光陰影（Blur Radius > 0）。
- **Don't** 引入 8px 以上的大圓角按鈕或卡片（膠囊標籤 full 圓角除外），避免流失樂團工作現場的粗獷俐落感。
- **Don't** 建立雙欄獨立滾動條或多重內部抽屜滾動。
- **Don't** 在場次標題中自創城市後綴或模糊演出八大類型分類。

## Touch Affordance & Active Feedback (小尺寸觸控認知與按壓反饋)

行動裝置觸控螢幕缺乏桌面端之懸浮（Hover）預覽能力。為平衡實體印刷美學與流暢的操作認知，本系統制定全域觸控反饋與熱區規範：

### 1. 墨水壓印回饋 (Flat Ink Stamp)
- **Token 與 Utility**: `.touch-stamp`（對應 `site/src/style.css` 與 `site/src/lib/constants.js` 的 `TOUCH_STAMP`）。
- **物理表現**: 手指按下瞬間呈現淡墨印痕（`active:bg-black/5`，深色模式 `dark:active:bg-white/10`），模擬將印章蓋在厚磅卡紙上的觸感。
- **Zero Shift 原則**: 嚴禁在小尺寸按壓時引發版面位移或晃動（零 micro-scale、零跳動），確保滑動或連點時極致穩定。
- **觸控延遲消除**: 強制搭配 `touch-action: manipulation` 與 `user-select: none`，消除行動瀏覽器 300ms 雙擊縮放延遲與文字誤選。

### 2. 漸進式實體暗示 (Progressive Affordance)
- **拒絕滿版超連結底線**: 舞台歌單曲目保持乾淨俐落的黑墨印刷字重（`font-semibold`），避免整頁充滿超連結藍字或下劃線。
- **實體標籤作為點擊靶點**: 跨場次導航與跳轉由右側明確的 `[🎫 →]` 或 `[🎫 城市 日期]` 實體膠囊承擔；收合區域固定以 `▸ / ▾` 三角指示符提示狀態。

### 3. 歌名精準熱區與防誤觸 (Title-Focused Scroll Safety)
- **熱區範圍**: 單場歌單（`ShowSlip`）的曲目點擊僅收斂於歌名文字區塊（搭配 `px-1 -mx-1 py-0.5 inline-block touch-stamp` 提供舒適的按壓範圍）。
- **滑動緩衝保護**: 左側演出序號（如 `M01`、`EN1`）及右側留白不綁定點擊事件，保留作為使用者大拇指上下滑動檢索時的安全非觸發區，徹底杜絕滑動時頻繁誤開彈窗。

### 4. 歌單控台收據排版純粹度與桌機迷你唱片封套懸浮名片 (Setlist Receipt Typography & Desktop Mini Vinyl Sleeve, ADR-0145)
- **拒絕常駐行內縮圖**: 單場控台曲目單（`ShowSlip`）與巡演共識歌單（`TourSlip`）堅持「STAGE SETLIST RUN SHEET」控台實體收據排版，不在每一行曲目旁常駐插入縮圖，避免連排十幾張同一張專輯的視覺雜訊與未發表曲空洞，保全文字垂直等寬掃視性（The Cue Monospace Rule）。
- **桌機 180ms 意圖防抖懸浮名片（Mini Vinyl Sleeve Hover Card）**: 在支援精準游標的桌面設備上，游標懸停曲目滿 180ms 淡入 64×64 專輯封面封套（`w-72 border border-ink/40 bg-card shadow-[4px_4px_0_rgba(0,0,0,0.18)] dark:shadow-none`），顯示所屬單曲/專輯初登場出處與單曲歷史引導。
- **無封面曲目靜默**: 無官方串流封面之曲目（Demo、即興過場、現場翻唱）靜默回退為純文字鏈結，不觸發懸浮窗，絕不渲染灰階佔位方塊。
- **行動觸控純淨直達**: 行動裝置與觸控螢幕透過 `@media (hover: hover)` 隔離，完全不觸發懸浮窗，維持輕快的單次點擊直接跳轉單曲票根（`SongSlip`）檢視完整大封面與試聽舞台。

## Attended Badges & Ticket Book Touchpoints (參戰標記徽章與票夾接觸點規範)

為呈現真實票根收納冊之實體工藝質感並確保無障礙對比標準，參戰記錄與票夾入口遵循以下設計規範：

### 1. 參戰標記徽章 (Attended Badge)
- **Token 契約**: 統一採用經典紙膠帶金底黑字 `bg-tape text-ink font-bold`，搭配極細墨黑邊框 `border border-ink/40` 與硬邊微投影 `shadow-2xs`。
- **對比度保證**: 徽章文字嚴格遵循 AAA 高對比規範（>= 7:1），禁止使用低對比或未經審核的彩色色碼。
- **小尺寸排版不變量**: 在導航膠囊（`ShowNavigator`）與日程項目（`TourSlip`）中的打勾徽章（`✓`）尺寸固定為 `w-3.5 h-3.5 text-[9px] rounded-full`，強制 `tabular-nums`、單一垂直居中與 `shrink-0`，防止文字過長造成按鈕擠壓或換行。

### 2. 票夾入口動態數字徽章 (Dynamic Count Badge)
- **零計數隱藏（Zero Invariant）**: 當參戰場次 `count === 0` 時，狀態列與行動懸浮球的數字徽章一律不渲染，保持視覺純淨；僅當 `count > 0` 時方動態渲染計數標記。
- **狀態列入口**: 桌面端底欄之 `[🎟️ 票夾]` 按鈕緊鄰「🏠 回首頁」，維持整齊的底部控制條美學。

### 3. 頂部狀態導航列與行動端極簡雙側懸浮鈕 (Top Status Bar & Mobile Floating Stamps)
- **桌面端統一排頭**: `ArchiveStatusBar` 常駐於首頁、檔案庫與所有特別頁（票夾、巡演長征、排行、官方發行）最頂端，右側提供跨頁按鈕與精簡語系切換器；頁面內不重複渲染第二條工具列。
- **行動端雙側極簡懸浮印章鈕（拒絕按鈕堆疊）**:
  - **左下角（單一收斂選單）**: 僅保留 1 顆方正 `[≡ MENU]` 印章鈕（右上角帶票夾計數徽章），點擊向上展開（`drop-up`）切換首頁／檔案庫／票夾／排行／巡演長征／作品，取代過去垂直堆疊 6 顆按鈕的做法。
  - **右下角（語系＋高頻操作）**: 常駐語系印章鈕（`TW / JP / EN / KO`，向上展開），並僅在檔案庫（`[🔍]` + `[篩選]`）與巡演長征（`[篩選]`）附加該頁高頻動作。
  - 全數維持方正實體印章鈕規格（`rounded-[3px]`、`border-[1.5px] border-ink`、硬邊 `2px 2px 0` 位移陰影與 `.touch-stamp`）。

## Atomic Date Presentation & Card Export Invariants (原子日期排版與小卡匯出不變量)

在單場紀念票券（`MemorialCardModal`，440px）與個人巡演票夾生涯里程碑小卡（`MilestoneCardModal`，540px）以及票券單據中，日期與星期之排版嚴格遵循以下不變量：

### 1. 原子演出日期不折行原則 (Atomic Show Date Invariant)
- **Unicode 斷行防護**: 西元日期與星期字串（例如 `2026-08-29（六）` 或 `2026-08-29 (Sat)`）因包含開啟括號（`（` 或 `(`，UAX #14 Open Punctuation），在容器寬度受限時極易被瀏覽器在括號前斷行造成 `(六)` 擠落。
- **排版契約**: 所有票卡、小卡及單據上顯示演出日期的節點，必須強制宣告 `whitespace-nowrap shrink-0`，確保整組日期為不可分割之原子單元。
- **次要資訊讓位**: 在並排排版中（如足跡清單之 `#{num} 日期` 與 `📍 地點`），次要資訊（地點、場館）必須宣告 `truncate min-w-0`（並限制最大寬度如 `max-w-[55%]`），在水平空間不足時優先截斷地點，絕對保全日期完整性。

### 2. 生涯小卡精簡巡演標題準則 (Milestone Card Short Title Presentation)
- **品牌冗餘消除**: 540px 生涯總結卡頂部已固定印刷大型樂團字標 `Official髭男dism`。下方「最初參戰」、「最近參戰」雙欄（每欄約 220px 寬度）及「參戰足跡全紀錄」清單中，巡演名稱一律優先採用 `shortUnitTitle(unit)`（如 `Rejoice`、`SHOCKING NUTS TOUR`），杜絕重疊的 `Official髭男dism` 前綴佔滿欄寬導致關鍵字被截斷。

## Cartographic Ticket Map & Callout Presentation Rules (票券地圖海岸線、外海引出線與縮放比例規範)

為確保互動式場地地圖（`VenueMapCanvas`）兼具專業地理製圖精確度與復古紙本票券工藝質感，嚴格遵循以下五項視覺與互動不變量：

1. **高精細真實海岸線幾何（High-Resolution Coastline Geometry）**:
   - 日本 47 都道府縣與亞洲海外副圖必須使用標準測繪級 TopoJSON／SVG 幾何（透過 `d3-geo` 投影生成真實半島、海灣與主要島嶼輪廓），嚴禁使用頂點數過少（`< 15` 點）導致都道府縣退化為矩形或梯形的粗糙多邊形。
2. **海洋純度與左下角 HUD 票夾聯動原則（Ocean Purity & HUD Ticket Card Presentation）**:
   - **禁止陸地與外海牽線雜亂**: 全國總覽層（Tier 1）嚴禁在都道府縣中心疊加貼膏藥文字框，亦不牽拉突兀的斜向延伸引出線（Callout Leader Lines）至外海，保持地圖輪廓極致清爽開闊。
   - **兩階懸浮與票券 HUD 狀態機**: 都道府縣詳情（館數、場次、踏破狀態、山陰聖地標誌）統一由左下角固定票券資訊卡（`venue-hud-card`）靈動呈現；點選任意都道府縣即觸發聚光推進（Spotlight Zoom）深入該縣場館針點清單。
3. **雙副聯插頁真實島嶼輪廓（Inset Coastlines Purity）**:
   - 左上角「✈️ OVERSEAS ASIA」與右下角「🌺 OKINAWA」打孔齒線副圖完整露出台灣島、朝鮮半島、中南半島、新加坡及沖繩本島之真實輪廓；城市與場次資訊同樣由左下角票券 HUD 統一接管，不延伸多餘引線干擾島嶼視覺。
4. **放大檢視恆定線寬與鄰縣淡化（Non-Scaling Stroke, Adaptive Pin Scale & Context Dimming）**:
   - 點選單一都道府縣推進放大（Tier 2 Spotlight Zoom）時，所有縣界路徑必須套用 `vector-effect="non-scaling-stroke"`，且場館針點半徑、字級與 Spiderfy 放射展開半徑必須除以當前 `viewBox` 縮放倍率（Zoom Scale Factor），確保放大 6～10 倍時線條依然纖細、針點維持精緻尺寸而不暴脹。
   - 放大狀態下，非選取之周邊鄰縣退居 `25%–30%` 不透明度作為地理方位背景，突顯目標都道府縣與縣內場館針點。
5. **海面經緯網格與巡演路線時間序列動畫（Ocean Graticule & Sequential Journey Playback）**:
   - 底圖海面鋪設低對比細緻經緯度格線（Graticule）與陸地微立體陰影（Offset Land Shadow），營造復古航海／鐵道票券地圖質感。
   - 「🚐 巡演路線」嚴禁一次畫出全部轉場曲線；必須以時間順序「一段接一段」動畫播放：目前段以亮金線條描繪（`stroke-dashoffset`）並帶沿線移動的交通工具圖示（🚐／✈️），抵達與連日駐留時激發金色光暈脈衝波（Pulse Wave Resonator），同時浮出該站日期與場館小票根。
   - **彗星拖尾三層階梯（Active Head ➔ Recent Tail ➔ Historic Footprint）**: 當前行駛段最亮；最近走過的 3~5 站（`completedLegs - 4 <= index < completedLegs`）為半透明「巡演拖尾」（`opacity 0.55`，線寬 `1.8`，站點 `opacity 0.75`）；更早的歷史路段沉澱為極細微光足跡（`opacity 0.18`，線寬 `1.0`，站點 `opacity 0.25`），既能一眼望見全生涯踏破網，又絕不干擾當前焦點。
   - 播放列提供播放／暫停、可拖曳時間軸（顯示目前日期與場館）與 `1×／2×／4×` 倍速；進入頁面或變更年份／巡演篩選時，一律從起點自動以 `2×` 播放；使用者手動暫停或拖曳後不再自動恢復；播至最終站即停住並顯示「重播」，不循環。分頁切換至背景時自動暫停，返回頁面後保持暫停。播放行為不依賴 `prefers-reduced-motion`（此為使用者主動進入的地圖內容，播放列本身即提供暫停控制）。
6. **純向量等角 3D 隨隊跟隨鏡頭與視角切換不變量（Pure Vector 3D Follow Cam & Perspective Invariants）**:
   - **純向量渲染零點陣模糊（Zero-Blur Native Vector Purity）**: 嚴禁在主地圖 SVG 上套用會導致瀏覽器 GPU 二次點陣化貼圖模糊的 CSS 3D `rotateX` 或 `perspective`；完全回歸純 SVG 向量引擎，由瀏覽器向量管線以原生 sub-pixel 精度繪製所有海岸線、字體與轉場線，保證在 4K Retina 與各級螢幕上銳利如刀、絲毫不糊。
   - **手工精雕立體 3D 紅色六人座休旅車（TourVan3D）**: 徹底告別 2D 圓圈貼紙 Emoji，以純向量幾何繪製真 3D 巡演車——具備熱血全紅純烤漆車身（無黑邊框干擾）、三排座深色座艙隱密車窗、銀色金屬後視鏡、四輪橡膠胎與銀色合金輪圈、車頂銀色金屬巡演樂器行李架（Silver Metallic Roof Rack with Touring Gear Box），以及車頭前方射出的兩道暖黃色大燈光束（Headlight Beams），並依路線切線角度動態平滑轉向。
   - **手工精雕立體 3D 尊爵銀白巡演客機（TourAirplane3D）**: 跨海及超長途航線採用與巡演車同等細膩質感的真 3D 噴射客機——具備珍珠銀白金屬機身（無黑粗邊框）、冷銀後掠主翼與精雕雙渦輪噴射引擎（附帶後方柔和氣流噴射痕）、深色隱密駕駛艙與客艙車窗列（含玻璃折射光痕）、機首前探雙道暖黃航行大燈光束、翼尖標準航行燈（左紅右綠）與垂直尾翼，懸浮空中時投射柔和海面機影。特寫追焦時維持 0.72×，切換全國全景時自動放大至 1.4×，視野極致清晰。
   - **預設全國全景視角與左下角無截斷票券卡（Default Overview & Fixed Bottom-Left Ticket HUD）**: 進入巡演路線模式時預設為「🗺️ 全國全景」（800×560 宏觀版圖，車輛自動放大至 1.35×/1.4× 清晰巡航），使用者可隨時切換「🎥 隨隊」特寫（280×196）；地圖畫布維持絕對正北朝上（North-Up），徹底避免方位旋轉造成的認知混亂。場次與場館資訊固定於左下角開闊海域（`bottom-2.5 left-2.5`，`data-testid="journey-hud-card"`）：行駛中動態顯示出發與前往下一站（`NEXT #X`），抵達或連日駐留時亮起金色到站徽章（`STOP #X`）；完整展示官方場館全稱、城市與日期，採自適應多行自然排版，徹底杜絕 `...` 粗暴截斷與文字溢出框框問題，點擊卡片可直接開啟該場次完整歌單。不遮擋本州、北海道與海外任何島嶼資訊。
   - **極簡篩選與去干擾介面**: 巡演路線模式移除冗餘的頂端統計數字與長字串圖例，年份與專場巡演一律採用精簡下拉選單（`<select id="journey-year-select">` 與 `<select id="journey-tour-select">`），確保操作直覺且不搶奪視覺焦點。
7. **場館地圖雙層懸浮 HUD 狀態機（Two-Tier Venue Map Hover HUD Machine）**:
   - **全國全景層（Macro Tier）**: 左下角票券卡（`data-testid="venue-hud-card"`）預設常駐顯示日本全國巡迴踏破進度（43/47 都道府縣踏破率 91.5% · 海外 4 國）；滑鼠懸浮至任一都道府縣時，卡片即時切換為該縣市級資訊（館數、場次數、山陰發跡聖地徽章；已踏破縣市顯示手型游標並可點擊直接推進 Spotlight Zoom，未踏破縣市則提示尚無登錄演出且不觸發空放）。
   - **局部放大層（Spotlight Zoom Micro Tier）**: 點進特定縣市後，左下角卡片靜止時顯示當前縣市總結；滑鼠懸浮至具體場館針點（或下方場館清單按鈕）時，左下角卡片即時切換為該個別場館卡片，且地圖針點與下方清單項呈現雙向鏡像高亮同步；點擊針點、卡片或列表項目直接載入該場館歷史公演歌單。
8. **分區都道府縣快速文字導覽與雙向空間高亮（Regional Prefecture Text Navigator & Spatial Mirroring, ADR-0141）**:
   - 為解決非日本使用者難以單憑 SVG 輪廓辨識各縣方位的障礙，於全國總覽（Tier 1）正下方配置標準八大地方＋海外分段頁籤與所屬縣市文字膠囊。
   - 預設聚焦於高頻巡演重鎮「關東地方」，杜絕「全部」頁籤造成的全島 43 縣資訊傾瀉與行動端抽屜垂直暴增。
   - 雙向即時高亮：文字膠囊 Hover 時，SVG 地圖對應縣以官方金（`--color-band`）亮起，左下角 HUD 同步顯示統計；SVG 地圖 Hover 時，對應文字膠囊同步高亮；點擊立即觸發 Spotlight Zoom 局部放大。
   - 未踏破 4 縣（岩手、三重、和歌山、宮崎）保留於所屬地方末端，以票券虛線邊框（`border-dashed`）與低對比 `text-muted` 置底呈現，點擊停用並提供無障礙說明。




## Anti-AI-Slop & Physical Craftsmanship Invariants (去 AI 味與實體工藝不變量)

為杜絕現代 SaaS / AI 生成介面之模板慣性（毛玻璃、大圓角、模糊擴散陰影、Emoji 膠囊牆與浮誇微動畫），全站所有視圖、彈窗與控制項嚴格遵守以下六條物理印刷不變量：

1. **領域符號 vs UI 印刷圖示邊界（Domain Symbol vs. UI Chrome Rule）**:
   - 僅限團員動物吉祥物（`🐨 🐱 🦍 🐻`）與個人遠征自駕者（`😎`）保留原生系統 Emoji 作為領域符號（參見 `GLOSSARY.md`）。
   - 所有導航頁籤、統計列、搜尋分組、狀態標籤、按鈕前綴、提示橫幅與彈窗標題，嚴禁使用系統 Emoji（如 `🎫 🎵 📍 📅 🎭 🎬 🥇 🔥 ✨ 🎯 💡`）；一律改用單色墨線 SVG（`1.5px–1.75px` stroke）或等寬印刷排版標記（如 `NO.01`、`[01]`、`NOTE:`、`▸`、`→`）。
2. **彈窗、抽屜與通知條實體化（Physical Overlay Rule）**:
   - 所有 Modal、Drawer、Toast 與 Floating Dock 一律採用 `rounded-[3px]`（抽屜頂緣亦同）、`border-[1.5px] border-ink`、`bg-card` 實體不透明紙底與零模糊硬邊陰影（如 `shadow-[6px_6px_0_rgba(0,0,0,0.22)]`）。
   - 全站禁止使用 `backdrop-blur-*`、`shadow-md/lg/xl/2xl`、`rounded-xl/2xl` 與非語意性 CSS 漸層背景。
3. **Header 印刷規格表（Archival Spec Ledger Line）**:
   - `ArchiveHeader` 標題下方之資料庫規模統計，嚴禁使用多顆帶框膠囊排成 KPI Pill Bar；統一收斂為單行細線分隔之等寬印刷規格表（Spec Ledger Line）。
4. **首頁印刷目錄清單（Archival Index Ledger）**:
   - `LandingHero` 下方 `01–06` 典藏入口嚴禁使用 `2×3` Bento 卡片牆與裝飾性小方框 Icon；改為單欄或雙欄 `1px` 印刷格線切分之目錄清單（Index Ledger），Hover 僅做底色反白或墨黑邊界切換。
5. **乾燥精準的檔案館語氣（Archival Editorial Tone）**:
   - 四語系介面文案（`zh-TW` / `ja` / `en` / `ko`）全面清除裝飾性 Emoji 與 SaaS 行銷動詞，維持日本官方場刊／舞台執行單（Run Sheet）之客觀精準語氣。
6. **零縮放、零彈跳微互動（Zero-Scale / Zero-Bounce Motion Rule）**:
   - 除巡演地圖路線播放中之即時位置信標（`animate-ping`）外，全站禁止任何圖片、封套、卡片或按鈕之 `hover:scale-*`、`active:scale-*`、`zoom-in-*`、`group-hover:-rotate-*` 與 `hover:-translate-y-*`。
   - 按壓回饋統一採用 `.touch-stamp`（Zero Shift 淡墨壓印）。
