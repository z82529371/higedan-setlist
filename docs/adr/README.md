# Official髭男dism LIVE ARCHIVE — 架構決策記錄 (ADR)

本目錄收錄專案自創立以來的所有重大架構設計決策（ADR）。每一份決策記錄皆包含背景問題陳述、決策方案與影響驗證，並與 `CONTEXT.md` 同步作為系統領域邏輯之單一真理來源（Single Source of Truth）。

---

## 決策總覽清單（共 142 篇）

> [!NOTE]
> **編號跳號說明**：本目錄編號自 ADR-0001 起至 ADR-0138 止。其中 ADR-0063、ADR-0064、ADR-0065、ADR-0068、ADR-0069 共 5 篇為早期介面排版草案，後續已被 ADR-0070 單欄聚焦架構完整吸收與替代，故無獨立保留歷史檔案；實體決策文件共計 133 篇。

| 決策標題 | 狀態 | 日期 |
| :--- | :---: | :---: |
| [分級收錄公開演出，TV 暫不收](0001-graded-archive-scope.md) | 部分已被替代 (Partially Superseded) | TV 演出部分已被 ADR-0045 / ADR-0056 替代（已正式收錄電視演出） |
| [資料用 JSON，網站用 Vite 靜態部署](0002-static-json-vite.md) | 已採納 (Accepted) | - |
| [v1 只做雙向查詢，統計延後](0003-query-first-stats-later.md) | 已採納 (Accepted) | - |
| [同巡演場次以模板加差異存放](0004-template-diff-storage.md) | 已採納 (Accepted) | - |
| [曲目清單不記錄 MC 與 OPENING](0005-drop-mc-markers.md) | 已採納 (Accepted) | - |
| [找歌曲與找場地切換為全域主檔查詢](0006-global-song-query.md) | 已採納 (Accepted) | - |
| [前端架構重構為 React 靜態單頁應用 (SPA)](0007-react-refactor.md) | 已採納 (Accepted) | - |
| [LiveFans 歌單解析、歌曲 ID 對齊與 UI 三行式展現規範](0008-livefans-parsing-and-layout-rules.md) | 已採納 (Accepted) | - |
| [巡演與事件按自足資料單元分檔存放](0009-self-contained-data-units.md) | 已採納 (Accepted) | - |
| [kind 改為特別標籤陣列，新歌以巡演為單位標記](0010-kind-as-tag-array-and-premiere.md) | 已採納 (Accepted) | - |
| [自彈自唱升格為 kind 卡片標籤（SOLO）](0011-solo-as-kind-card.md) | 已採納 (Accepted) | - |
| [相連同 kind 卡片合併為一段渲染（run）](0012-run-merge-of-consecutive-same-kind.md) | 已採納 (Accepted) | - |
| [場館命名改為中文優先](0013-venue-chinese-first.md) | 已採納 (Accepted) | - |
| [單元選擇器按容器分群（巡演／事件），事件排用藤紫](0014-unit-selector-by-container.md) | 已被替代 (Superseded) | 被 ADR-0056（七大演出分類）與 ADR-0067、ADR-0070 替代 |
| [0015 次級分組篩選鈕列（歌曲按專輯、場地按地區、場次按演出類型）](0015-grouped-sub-filter-pill-bars.md) | 已採納 (Accepted) | - |
| [0016 音樂祭彩排試音（Rehearsal）過場標記與專場／事件歸類](0016-soundcheck-interlude-and-event-type-classification.md) | 已採納 (Accepted) | - |
| [0017 單場次 kind 標籤覆寫與前端防護規格](0017-diff-kind-override-and-array-normalization.md) | 已採納 (Accepted) | - |
| [0018 中央場館字典與新場地自動翻譯規範](0018-centralized-venue-dictionary-and-auto-translation.md) | 已採納 (Accepted) | - |
| [0019 場次二級年份過濾與開演時間解析規範](0019-two-level-year-filter-and-opens-at-parsing.md) | 已採納 (Accepted) | - |
| [0020 Diff 還原演算法與被跳過錨點保護規格](0020-diff-resolve-algorithm-fix.md) | 已採納 (Accepted) | - |
| [0021 自動化資料校驗與防錯修復流程規格](0021-automated-data-validation-pipeline.md) | 已採納 (Accepted) | - |
| [0022 跨巡演純 ID 批次匯入與現場 Interlude/副標題解析規格](0022-cross-tour-id-batch-import-and-interlude-parsing.md) | 已採納 (Accepted) | - |
| [0023 未知事件動態 Slug 歸檔與非髭男曲目表示法規範](0023-dynamic-event-slug-import-and-non-higedan-song-formatting.md) | 已採納 (Accepted) | - |
| [0024 中央場館字典單一真理來源與自動反向校正管線](0024-centralized-venue-dictionary-single-source-of-truth.md) | 已採納 (Accepted) | - |
| [25. cmt 註解過濾、點歌標籤自動辨識與共識標籤採樣規範](0025-cmt-parsing-request-tag-and-consensus-kind-rules.md) | Accepted | 2026-09-29 |
| [26. cmt 獨立過場之 DOM 相對依附排序規範](0026-cmt-dom-relative-attachment-sorting.md) | Accepted | 2026-09-29 |
| [27. TV拼盤類型、sl系解析相容與空解析保護](0027-tv-medley-sl-parsing-and-empty-guard.md) | Accepted | 2026-09-29 |
| [28. 同曲異註記的版本差異差異化與 kind 殘餘觸發規則](0028-same-song-version-note-diff.md) | Accepted | 2026-09-29 |
| [29. 單格多 cmt 全收錄、排序次鍵與事件過場過濾修正](0029-multi-cmt-capture-and-rehearsal-normalization.md) | Accepted | 2026-09-29 |
| [30. 安可分隔線語義：標記後全為安可（結構性分隔才傳染）](0030-encore-divider-propagation.md) | Accepted | 2026-09-29 |
| [31. 未知翻唱過場保留曲名：note 合併曲名與現場備註](0031-cover-interlude-keep-title.md) | 已廢止 (Superseded by [ADR-0032](0032-cover-title-track.md)) | 2026-09-29 |
| [32. 翻唱曲改記無連結正式軌（title 軌，不進主檔）](0032-cover-title-track.md) | Accepted | 2026-09-30 |
| [33. 拼盤頁髭男過濾與未知匯入 TV 判別](0033-higedan-only-festival-filter.md) | Superseded by [0045-five-performance-categories-and-tv-parsing-boundary.md](0045-five-performance-categories-and-tv-parsing-boundary.md) (音樂祭過濾部分) | 2026-09-30 |
| [34. 場館字典稽核修正與同步管線缺口修補](0034-venue-dictionary-audit.md) | Accepted | 2026-09-30 |
| [35. 前端 Hash 深連結：子連結、前後頁與翻唱詳情](0035-hash-deep-links.md) | Accepted | 2026-09-30 |
| [36. Editorial 巡演批量匯入與管線缺口修補](0036-editorial-tour-batch-import.md) | Accepted | 2026-09-30 |
| [37. Editorial 未發表曲建檔與映射刷新](0037-editorial-unreleased-songs.md) | Accepted | 2026-09-30 |
| [38. indie 迷你專輯建檔與分組](0038-indie-mini-album.md) | Accepted | 2026-09-30 |
| [39. ADR 稽核：標記不搬檔與術語缺口修補](0039-adr-audit-cleanup.md) | Accepted | 2026-09-30 |
| [Tailwind v4 取代手寫 CSS（像素級還原＋薄客製層）](0040-tailwind-v4-migration.md) | 已採納 (Accepted) | - |
| [硬零自訂 CSS（ADR-0040 修正案）](0041-hard-zero-tailwind.md) | 已採納 (Accepted) | - |
| [42. 缺播放器索引曲目之模板對位排序規範](0042-missing-idx-template-anchoring.md) | Accepted | 2026-10-01 |
| [43. Cover 軌看內容判定與手排位置鎖定](0043-cover-content-rule-and-locked.md) | Accepted | 2026-10-01 |
| [44. LCS 最長公共子序列對齊與常駐 Smoke 測試](0044-lcs-optimal-diff-alignment-and-smoke-tests.md) | Accepted | 2026-10-01 |
| [45. 五大演出分類體系與電視／音樂祭解析邊界隔離](0045-five-performance-categories-and-tv-parsing-boundary.md) | 部分已被替代 (Partially Superseded) | 分類體系已被 ADR-0056/ADR-0078 擴充為八大類；電視與音樂祭解析隔離規範依然有效 |
| [ADR-0046: 單元完整標題保留與按鈕自訂簡稱（shortTitle）覆寫機制](0046-unit-short-title-override.md) | 已採納 (Accepted) | - |
| [ADR-0047: 未收錄本家歌曲匯入警報（Tripwire）與曲庫雙向健康審計](0047-unregistered-song-import-tripwire.md) | 已採納 (Accepted) | - |
| [ADR-0048: 同年同節目事件邊界劃分與 Slug 碰撞日期消歧義](0048-event-granularity-and-slug-collision-disambiguation.md) | 已採納 (Accepted) | - |
| [ADR-0049: 全域分組檢索下拉選單（Global Categorized Search Dropdown）與穿透跳轉](0049-global-categorized-search-dropdown.md) | 已採納 (Accepted) | - |
| [ADR-0050: 跨年份巡演單一容器歸屬與連續組曲解析傳導規範](0050-cross-year-tour-unification-and-medley-propagation.md) | 已採納 (Accepted) | - |
| [ADR-0051: 未發行曲目《明け方のゲッタウェイ》建檔與純日文活動 Slug 防禦規範](0051-unreleased-song-akegata-no-getaway-and-pure-japanese-event-slugs.md) | 已採納 (Accepted) | - |
| [ADR-0052: one-man tour 2019 巡演建檔與 1049544 仙台場 Scrambled DOM 曲序校準鎖定](0052-one-man-tour-2019-import-and-scrambled-dom-calibration.md) | 已採納 (Accepted) | - |
| [ADR-0053: 聯合專場（Two-Man Live）系列活動聚合與腳本變數作用域修復](0053-joint-live-series-exemption-and-two-man-live-2019.md) | 已採納 (Accepted) | - |
| [ADR-0054: 跨年份巡演 Slug 生成防拆機制、巡演目錄導向與 one-man tour 18/19 建模](0054-cross-year-tour-slug-and-container-routing.md) | 已採納 (Accepted) | - |
| [ADR-0055: 非本家翻唱曲目與未發行作品庫邊界規範](0055-cover-songs-title-track-boundary.md) | 已採納 (Accepted) | - |
| [ADR-0056: 七大演出類型分類體系與學園祭／特別專場正規化規範](0056-seven-category-performance-taxonomy.md) | 部分已被替代 (Partially Superseded) | 分類體系已被 ADR-0078 擴充為八大分類（新增店家活動） |
| [ADR-0057: 巡演容器升格判定與 setlist 冗餘屬性清除機制](0057-tour-container-promotion-and-setlist-purge.md) | 已採納 (Accepted) | - |
| [ADR-0058: 純樂團名稱事件標題回退為樂團名加日期規範](0058-bare-artist-event-title-fallback-to-band-and-date.md) | 已採納 (Accepted) | - |
| [ADR-0059: 整輪巡演固定翻唱曲目納入共識模板規範](0059-tour-wide-fixed-cover-in-template-setlist.md) | 已採納 (Accepted) | - |
| [ADR-0060: 翻唱曲純文字呈現與 #/title/ 路由退役規範](0060-cover-songs-plain-text-display-and-title-route-retirement.md) | 已採納 (Accepted) | - |
| [ADR-0061: 無歌單場次隱藏模式與存根事件架構 (Hidden No-Setlist Mode and Stub Event Architecture)](0061-hidden-no-setlist-mode-and-stub-event-support.md) | 已採納 (Accepted) | - |
| [ADR-0062: 歌曲演出列表雙層分類與單元群組化架構 (Two-Layer Song Shows Categorization and Unit Grouping Architecture)](0062-two-layer-song-shows-categorization-and-unit-grouping.md) | 已採納 (Accepted) | - |
| [ADR-0066: 歌曲類型篩選按鈕平均分配、歌曲場次計數修正與場地列表 UI/UX 優化](0066-song-category-buttons-and-venue-ui-ux-optimization.md) | 已採納 (Accepted) | - |
| [ADR-0067: 精準對齊 Official 髭男 dism 官網 (higedan.com) 設計色系代幣](0067-official-higedan-color-palette-alignment.md) | 已採納 (Accepted) | - |
| [ADR-0070: 初心者友善單欄聚焦自助導航架構 (Beginner-Proof Single-Column Kiosk Architecture)](0070-beginner-proof-single-column-kiosk-architecture.md) | 已採納 (Accepted) | 替代早期 UI 草案 (ADR-0063~0065, ADR-0068~0069) |
| [ADR-0071: 合作單曲分類維度、聯合專場曲目收錄邊界與早期未發行曲庫擴充](0071-collaboration-single-taxonomy-and-joint-live-filtering.md) | 已採納 (Accepted) | - |
| [ADR-0072: 早期地下未發行曲庫擴充、Billy Joel 翻唱判定與場館命名標準化](0072-underground-unreleased-songs-billy-joel-covers-and-venue-normalization.md) | 已採納 (Accepted) | - |
| [ADR-0073: 早期地下專場系列命名統一、未發表曲庫擴充與 2013 松江場次校準](0073-early-underground-live-taxonomy-and-tonight-series-unification.md) | 已採納 (Accepted) | - |
| [ADR-0074: 未發行歌曲連續段落合併渲染規範 (Unreleased Song Run-Merge Architecture)](0074-unreleased-song-run-merge.md) | 已採納 (Accepted) | 部分推翻 ADR-0012 |
| [ADR-0075: 演出年份膠囊場數標籤與分類動態統計 (Year Selector Show Count Badge and Category Scoped Accounting)](0075-year-selector-show-count-badge.md) | 已採納 (Accepted) | 增強 ADR-0070 第二層導航 |
| [ADR-0076: 中央場館字典全量審計與地理資訊正名標準化 (Central Venue Dictionary Audit and Geographical Normalization)](0076-venue-and-geography-dictionary-full-audit-and-normalization.md) | 已採納 (Accepted) | 強化 ADR-0013 / ADR-0034 |
| [ADR-0077: 演出來源動態標籤識別與多渠道一手史料呈現 (Dynamic Provenance Source Labeling for X and Multi-Source Archives)](0077-dynamic-provenance-source-labeling-for-x-and-external-sources.md) | 已採納 (Accepted) | 擴充 ADR-0002 / ADR-0010 |
| [ADR-0078: 八大演出類型分類體系與店家活動（インストアイベント）收錄規範](0078-eight-category-performance-taxonomy-and-instore-events.md) | 已採納 (Accepted) | 擴充 ADR-0056，七大升級至八大分類 |
| [ADR-0079: 官方網站一手公告來源全量回填與巡演來源繼承規範 (Official Website News Provenance and Tour Inheritance Architecture)](0079-official-website-news-provenance-and-tour-inheritance.md) | 已採納 (Accepted) | 擴充 ADR-0077 多來源史料架構 |
| [ADR-0080: 現場舞台單據與巡演紀念小卡領域分工暨三主題體系 (Stage Run Sheet Slip and Memorial Setlist Card Architecture)](0080-stage-run-sheet-slip-and-memorial-card-modal.md) | 已採納 (Accepted) | 網頁母單純白與小卡三主題解耦、曲目行徽章純淨化 |
| [ADR-0081: 全站正名、官方翹鬍子品牌識別與頂部 Micro-Hero 數據引導架構 (Brand Identity Normalization and Micro-Hero Architecture)](0081-brand-identity-normalization-and-micro-hero-architecture.md) | 已採納 (Accepted) | 拔除亞洲巡演舊標籤、全站正名、官方翹鬍子 Favicon 向量鏈、Header 去煽情化與 Micro-Hero 數據膠囊列 |
| [ADR-0082: 行動端浮動導航抽屜、雙向喚起與全站 RWD 人體工學架構 (Mobile-First Bottom Sheet Navigation and RWD Architecture)](0082-mobile-first-bottom-sheet-navigation-and-rwd-architecture.md) | 已採納 (Accepted) | 解決窄螢幕四階導航壓迫、iOS Safari 防縮放、工具列分流與拇指友善巡演步進器 |
| [ADR-0083: 場地票券演出類型分流標籤列與雙票券體驗一致性規範 (VenueSlip Category Filter Tabs and Slip Consistency)](0083-venue-category-filter-tabs-and-slip-consistency.md) | 已採納 (Accepted) | 場地票券新增動態演出類型分流標籤，與歌曲票券達成 100% 心智模型與架構對稱 |
| [ADR-0084: 多階導航折疊手風琴與單據實用工具集成架構 (Collapsible Multi-Tier Navigators and Slip Utilities)](0084-collapsible-navigators-and-slip-utilities.md) | 已採納 (Accepted) | 解決多階導航佔據視窗高度問題，整合對比與分析工具抽屜 |
| [ADR-0085: 行動端獨立雙操作 FAB 塢與聚光燈搜尋架構 (Mobile Dual Action Dock and Spotlight Search)](0085-mobile-dual-action-dock-and-spotlight-search.md) | 已採納 (Accepted) | 分離搜尋與篩選按鈕，建立滿版串流聚光燈搜尋體驗 |
| [ADR-0086: 日系溫潤紙質色盤與全景網點背景架構 (Warm Paper Palette and Dot Grid Background Architecture)](0086-warm-paper-palette-and-dot-grid-background.md) | 部分已被替代 (Partially Superseded) | 暖米紙色盤保留；網點背景已被 ADR-0091（5mm 方眼手帳格線）替代 |
| [ADR-0087: 頂部全寬吸頂動態狀態列架構 (Top Full-Width Sticky Dynamic Status Bar Architecture)](0087-top-full-width-sticky-status-bar.md) | 已採納 (Accepted) | 頂部黃條全寬置頂吸附，動態響應場次／歌曲／場地切換並支援點擊回跳 |
| [ADR-0088: 實體演唱會門票擬物工藝：不透明封箱膠帶、雙側撕票缺口與典藏條碼 (Authentic Concert Ticket Notches, Opaque Gaffer Tape, and Vintage Barcode)](0088-authentic-ticket-notches-and-opaque-tape.md) | 部分已被替代 (Partially Superseded) | 撕票缺口與條碼底欄保留；膠帶部分已被 ADR-0089（手撕和紙膠帶）替代 |
| [ADR-0089: 日系手撕和紙膠帶、微縮防偽線與實體票券雙色結構工藝 (Serrated Washi Tape, Microprint Security Stripe, and Two-Tone Ticket Stub Architecture)](0089-washi-tape-and-concert-stub-craftsmanship.md) | 已採納 (Accepted) | 膠帶升級齒刀鋸齒邊與微消光纖維，新增雙色票根分界與微縮文字安全帶 |
| [ADR-0090: 日系典藏手感紙質有機微紋理與控台聚光微光架構 (Tactile Archival Paper Grain and Soundboard Lamp Ambient Spotlight Architecture)](0090-tactile-archival-paper-and-ambient-spotlight.md) | 已採納 (Accepted) | 導入有機紙漿微粒與檯燈柔光聚光暈 |
| [ADR-0091: 日系 5mm 方眼手帳筆記本與檯燈聚光背景架構 (Japanese 5mm Graph Notebook and Desk Lamp Ambient Glow Architecture)](0091-japanese-graph-notebook-background.md) | 已採納 (Accepted) | 滿版鋪設 20px 方眼手帳格線與檯燈柔光，完美契合紙膠帶票券剪貼本隱喻 |
| [ADR-0092: 暖米白原色卡紙全面替代純白與零刺眼白底決策 (Warm Ivory Cardstock and Zero Pure White Architecture)](0092-warm-ivory-cardstock-and-zero-pure-white.md) | 已廢止 (Superseded) | 前景卡色已被 ADR-0094（柔暖牛奶白 #f8f7f4）替代 |
| [ADR-0093: 日系手帳同色卡紙純粹化與背景格線層級隔離架構 (Unified Notebook Cardstock and Background Stacking Context Architecture)](0093-unified-notebook-cardstock-and-stacking-context.md) | 部分已被替代 (Partially Superseded) | 背景格線層級隔離保留；卡色已被 ADR-0094（柔暖牛奶白 #f8f7f4）替代 |
| [ADR-0094: 日系柔暖牛奶白卡紙與實體對比階梯決策 (Soft Milk White Cardstock and Physical Contrast Hierarchy Architecture)](0094-soft-milk-white-cardstock-and-contrast-hierarchy.md) | 已採納 (Accepted) | 鎖定 #f8f7f4 柔暖牛奶白，杜絕 #ffffff 死白刺眼眩光，建立清晰實體票券紙張對比階梯 |
| [ADR-0095: 純淨聚光燈首頁門面與雙模檔案庫檢索架構 (Spotlight Minimalist Landing Page and Dual-Mode Architecture)](0095-spotlight-minimalist-landing-page-and-dual-mode-architecture.md) | 已採納 (Accepted) | 建立純淨留白之聚光燈首頁門面，結合雙模切換、深層連結穿透與緊湊檔案庫 AppBar |
| [ADR-0096: 日期智能檢索、日曆懸浮視窗與日期有場次受限交互規範 (Date Search and Calendar Modal Architecture)](0096-date-search-and-calendar-modal-architecture.md) | 已採納 (Accepted) | 支援多種日期格式全域搜尋直達場次，並提供有場次才可點選的專屬演出日曆懸浮視窗 |
| [ADR-0097: 演出時間領域模型與開場開演雙時制對齊決策 (Performance Time Domain Model and Dual-Time Alignment)](0097-performance-time-domain-model-and-dual-time-alignment.md) | 已採納 (Accepted) | 統一雙時間與單時間開場開演領域模型（formatShowTime），消弭 320 場歷史單時誤標開場之歧義 |
| [ADR-0098: 歷史缺漏歌單佔位曲目規範與雙維度審查索引架構 (Placeholder Track Specification and Dual Missing Data Audit Architecture)](0098-placeholder-track-specification-and-missing-data-audit-architecture.md) | 已採納 (Accepted) | 確立曲序缺漏以（曲目未詳）客觀佔位保留時序，並建立全庫 155 場缺歌單與 207 場缺時間之審查索引清單 |
| [ADR-0099: 《Joanna》翻唱考證與歌曲主檔邊界校正 (Joanna Cover Attribution and Song Master Boundary Calibration)](0099-joanna-cover-attribution-and-song-master-boundary.md) | 已採納 (Accepted) | 考證藤原聰喜愛 Kool & The Gang 脈絡，將早期《Joanna》由地下原創主檔校正為純文字翻唱軌，貫徹 ADR-0055 邊界 |
| [ADR-0100: 離屏隔離渲染與真透明圓角圖片匯出架構 (Offscreen Isolated Rendering and True Alpha Rounded Image Export Architecture)](0100-offscreen-rendering-and-true-alpha-rounded-image-export.md) | 已採納 (Accepted) | 建立離屏沙盒深層複製與固定寬度量測機制，消弭行動端小尺寸圖片跑版與底部留白，保留純淨 Alpha 透明圓角 |
| [ADR-0101: 前端巨石檔案模組化與架構分層重構決策 (Frontend Modularization and Component Hierarchy Architecture)](0101-frontend-modularization-and-component-hierarchy.md) | 已採納 (Accepted) | 解耦 slips.jsx 與 App.jsx 兩大巨石檔案，建立 Slips、Navigators、Hooks、Layout 清晰四層架構 |
| [ADR-0102: 巡演總覽領域實體與雙模切換架構 (Tour Summary Slip and Shared Route Architecture)](0102-tour-slip-and-shared-route-architecture.md) | 已採納 (Accepted) | 建立巡演總覽（TourSlip）、四級登場頻率、非模板雙日輪替對稱專區、純淨票券排版與 #/tour/:unitId 雙向路由 |
| [ADR-0103: pnpm Monorepo Workspace 拓撲正規化與 CI 對齊 (pnpm Monorepo Workspace Topology and CI Alignment)](0103-pnpm-workspace-monorepo-topology-and-ci-alignment.md) | 已採納 (Accepted) | 建立根目錄 pnpm-workspace.yaml、整合統一 pnpm-lock.yaml，聲明 packageManager 對齊 GitHub Actions CI 與快取 |
| [ADR-0104: 全域小尺寸觸控認知與墨水壓印架構 (Global Mobile Touch Affordance and Flat Ink Stamp Architecture)](0104-mobile-touch-affordance-and-flat-ink-stamp.md) | 已採納 (Accepted) | 建立全域 .touch-stamp 墨水壓印反饋、漸進式實體暗示與歌名精準熱區防誤觸架構 |
| [ADR-0105: 官方一手歌曲主標題與雙語別名檢索架構 (Song Canonical Titles and Dual-Language Alias System)](0105-song-canonical-titles-and-alias-system.md) | 已採納 (Accepted) | 嚴守日本官方一手原創曲名為不可變主檔，結合官方英文別名索引與副標展示，嚴禁民間自創俗稱 |
| [ADR-0106: 官方正式商業發行重編版本之獨立歌曲邊界判定準則 (Official Re-recorded Version Song Entity Boundary)](0106-official-re-recorded-version-song-boundary.md) | 已採納 (Accepted) | 以官方商業發行 Tracklist 作為獨立歌曲客觀判準，修正 Rejoice ver. 實體並清除巡演模板冗餘虛擬差異 |
| [ADR-0107: 多國語言在地化架構與實體領域邊界 (Multi-Language Localization and Taxonomy Boundary)](0107-multi-language-localization-and-taxonomy-boundary.md) | 已採納 (Accepted) | 建立四語系 UI 與分類層在地化架構、?lang= 路由縫合、票券美學切換器、搜尋框多語索引與實體不可變邊界 |
| [ADR-0108: 行政地名多語在地化與場館一手真實邊界 (Administrative Geography Localization & Venue Integrity Boundary)](0108-administrative-geography-localization-and-venue-integrity.md) | 已採納 (Accepted) | 確立城市與都道府縣四語在地化、全域搜尋跨語檢索，守護場館建築實體一手真理不可變邊界 |
| [ADR-0109: 測試架構抽離、領域模組化與無頭 SSR 單例最佳化 (Modular Test Architecture and Headless SSR Singleton)](0109-modular-test-architecture-and-headless-ssr-singleton.md) | 已採納 (Accepted) | 將 4000 行巨石測試解構為 pipeline、invariants、ui 三層領域模組與 Vite 惰性單例，提供細粒度指令與透明轉發門面 |
| [ADR-0110: 官方場館正名在地化與多語雙向呈現架構 (Official Venue Localization & Cross-Lingual Presentation)](0110-official-venue-localization-and-cross-lingual-presentation.md) | 已採納 (Accepted) | 確立場館官方正名在地化、日本新字體歸位、安全回退原生名、URL 路由解耦與全域搜尋跨語雙向檢索 |
| [ADR-0111: 場館實體主檔、原生名回退鏈與跨語系路由寬容解析架構 (Venue Master Profiles, Native Fallback Chain & Deep Link Resolution)](0111-venue-master-profiles-native-fallback-and-deep-link-resolution.md) | 已採納 (Accepted) | 建立專屬場館領域主檔 venue-profiles.json、一手在地原生名回退鏈與 URL 路由跨語系寬容解析 |
| [ADR-0112: 多語言字體架構、語言專屬字體棧與 CJK 異體字隔離 (Multi-Lingual Typography and Locale-Isolated Font Stacks)](0112-multi-lingual-typography-and-locale-isolated-font-stacks.md) | 已採納 (Accepted) | 建立動態 html lang 同步、CSS :lang() 四語專屬字體棧、擴充 Noto Sans KR 與 Plus Jakarta Sans，杜絕 CJK 異體字污染 |
| [ADR-0113: 個人巡演護照、打卡持久化、動態生涯指標與自製小卡領域架構 (Personal Concert Passport, Attendance Persistence, Dynamic Milestones & Commemorative Card Architecture)](0113-personal-concert-passport-and-commemorative-card-architecture.md) | 已被取代 (Superseded by ADR-0114) | 建立純前端 LocalStorage 持久化、專屬 #/passport 路由、動態生涯里程碑計算與雙模態小卡透明 PNG 匯出管線 |
| [ADR-0114: 巡演票夾領域重構、意象升級與 Passport 概念廢棄架構 (Concert Ticket Book Domain Refactoring, Metaphor Upgrade & Passport Deprecation Architecture)](0114-concert-ticket-book-domain-refactoring-and-passport-deprecation.md) | 已採納 (Accepted) | 徹底廢棄護照出國意象與 #/passport 路由，升級為現場票券收納本（巡演票夾 Ticket Book）、#/tickets 一級路由與自動升級遷移管線 |
| [ADR-0115: 巡演日程就地收錄、首頁四大核心特色與全域票夾動態接觸點架構 (Tour Stop In-Place Check-in, Landing Feature Quartet & Ticket Book Dynamic Touchpoints Architecture)](0115-tour-stop-in-place-check-in-and-landing-quartet-architecture.md) | 已採納 (Accepted) | 確立首頁純淨聚光燈與票夾發現性權衡、四大特色亮點卡、巡演日程就地收進票夾與全域動態徽章接觸點 |
| [ADR-0116: 票夾歌迷身分識別、歌曲解鎖率未發表曲邊界與生涯小卡編年史重構 (Ticket Book Holder Identity, Unreleased Song Coverage Boundary & Career Milestone Chronicle Architecture)](0116-ticket-book-holder-identity-and-milestone-chronicle-architecture.md) | 已採納 (Accepted) | 擴充 holderName 全域身分與雙卡同步、歌曲解鎖率嚴格排除未發表曲、生涯小卡重構為雙行足跡編年史與時間軸空間緊緻化 |
| [ADR-0117: 原子演出日期防折行不變量與生涯里程碑小卡巡演標題精簡架構 (Atomic Show Date Invariant & Milestone Card Short Title Presentation Architecture)](0117-atomic-show-date-invariant-and-milestone-card-short-title-presentation.md) | 已採納 (Accepted) | 確立演出日期 whitespace-nowrap shrink-0 原子防擠下不變量，並將生涯小卡巡演名稱全面改採 shortTitle 精簡呈現 |
| [ADR-0118: 個人巡演票夾雙軌備份、跨裝置轉移與防禦性檢核架構 (Ticket Book Dual-Track Backup, Cross-Device Transfer & Defensive Ingestion Architecture)](0118-ticket-book-dual-track-backup-and-defensive-transfer-architecture.md) | 已採納 (Accepted) | 實作票夾模式 C 雙軌備份與轉移、6 道防禦檢核、本地優先不可篡改原則、孤兒場次寬容保留、變更預覽狀態機與完全去工程黑話介面 |
| [ADR-0119: PWA 現場離線瀏覽支援、Web App Manifest 與 Cache-First 快取架構 (Progressive Web App Offline Support, Web App Manifest & Cache-First Service Worker Architecture)](0119-pwa-offline-support-and-web-app-manifest.md) | 已採納 (Accepted) | 配置合規 manifest.webmanifest 與雙規圖示、輕量 Cache-First Service Worker 離線快取、Vite bundle 注入與 SSR 安全隔離 |
| [ADR-0120: 票夾參戰時間軸就地匯出紀念票根與彈窗狀態解耦架構 (In-Place Memorial Ticket Export & Timeline Interaction Architecture)](0120-in-place-memorial-ticket-export-and-timeline-interaction-architecture.md) | 已採納 (Accepted) | 實作時間軸卡片就地匯出入口、無跳轉彈窗狀態組裝、自動繼承座席心得與印章、一鍵 PNG 下載與四語系在地化 |
| [ADR-0121: 未收錄歌單與缺失時間之樂迷情報協尋與預填回報架構 (Crowdsourced Setlist Quest & Prefilled Mailto Architecture)](0121-crowdsourced-setlist-quest-and-prefilled-mailto-architecture.md) | 部分已被替代 (Partially Superseded) | 將 113 場空歌單升級為點陣票根風格樂迷情報協尋卡；純 mailto 協定已被 ADR-0122 替代 |
| [ADR-0122: 站內情報線索投遞彈窗、佐證連結驗證與無伺服器轉發架構 (In-App Lead Drop Modal, Evidence Verification & Serverless Forwarding Architecture)](0122-in-app-lead-drop-modal-and-crowdsourced-evidence-architecture.md) | 已被替代 (Superseded by ADR-0123) | 實作站內線索投遞彈窗；Web3Forms 背景轉發已被 ADR-0123（純前端直連）替代 |
| [ADR-0123: 拒絕過度工程化與現場情報純前端直連架構 (Over-engineering Refusal & Pure Frontend Direct Compose Architecture)](0123-overengineering-refusal-and-pure-frontend-direct-compose-architecture.md) | 已採納 (Accepted) | 拒絕過度工程化，移除 Web3Forms 與後端依賴，實作網頁版 Gmail 一鍵直達、剪貼簿複製與四語系在地化 |
| [ADR-0124: 互動式場地地圖、雙層座標聚合與巡演移動路線序列基礎架構 (Interactive Venue Map, Two-Tier Coordinate Clustering & Tour Journey Route Architecture)](0124-interactive-venue-map-and-tour-journey-route-architecture.md) | 已採納 (Accepted) | 建立 347 處實體場館雙層座標與同址放射展開、日本 47 都道府縣＋沖繩／亞洲海外雙副聯插頁 SVG 底圖、五大介面適配與巡演移動三態（駐留／巡演車／飛機）純函式契約 |
| [ADR-0125: 全生涯巡演足跡一級獨立頁面、懸浮 Emoji 按鈕與小尺寸場地地圖抽屜收納架構 (Career Tour Footprint Independent View, Floating Emoji Controls & Mobile Venue Map Drawer Confinement Architecture)](0125-career-journey-route-independent-view-and-mobile-drawer-confinement.md) | 已採納 (Accepted) | 將全生涯巡演足跡升格為一級獨立頁面（JourneyPage）、左下角垂直懸浮 Emoji 按鈕（🚐 與 🎟️）、淨空抽屜內部，並將小尺寸場地地圖全面收納於抽屜內部 |
| [ADR-0126: 行動端直式三聯票券場地地圖與響應式投影幾何架構 (Responsive Triptych Portrait Venue Map & Projection Geometry Architecture)](0126-responsive-triptych-portrait-venue-map-architecture.md) | 已採納 (Accepted) | 實作行動端純自動響應切換直式三聯長條畫布（國外➔日本本土➔沖繩）、三聯打孔齒線分割、單一連貫 SVG 跨海航線繼承與自然頁面流動不變式 |
| [ADR-0127: 小尺寸全生涯巡演足跡極大化地圖與行動端篩選抽屜架構 (Mobile Tour Journey Maximized Canvas & Filter Drawer Architecture)](0127-mobile-tour-journey-floating-console-and-cinema-architecture.md) | 已採納 (Accepted) | 確立小尺寸巡演足跡地圖極大化、底層標準懸浮按鈕、滑出式巡演篩選抽屜與沉浸影院全螢幕模式架構 |
| [ADR-0128: 巡演票券路線圖與個人票夾參戰足跡整合及場館定位郵戳收斂架構 (TourSlip Route Map & Ticket Book Footprint Integration with Venue Mini Locator Stamp Omission Architecture)](0128-tour-slip-journey-and-ticket-book-footprint-integration-architecture.md) | 已採納 (Accepted) | 實作 TourSlip 列表/路線圖雙模式切換與線上場次隔離、TicketBook 個人 47 都道府縣制霸足跡與里程碑獨立折疊，並正式廢除 VenueSlip 冗餘微型定位郵戳地圖 |
| [ADR-0129: 團員動物吉祥物動畫、代表曲目廢除與個人參戰足跡明信片圖卡架構 (Band Animal Avatars, Representative Song Omission & Ticket Book Footprint Postcard Export Architecture)](0129-band-animal-avatars-and-ticket-book-footprint-export-architecture.md) | 已採納 (Accepted) | 確立四位團員動物吉祥物（🐨🐱🦍🐻）與三態巡演狀態機、嚴守樂團巡演 vs 歌迷足跡登場邊界、果斷剔除「代表曲目」過度設計，並建立票夾獨立 540px 參戰足跡明信片 PNG 匯出架構 |
| [ADR-0130: 純原生 Emoji 吉祥物、日本右駕自駕遠征與票夾高密度版面架構 (Native Emoji Avatars, Japanese RHD Solo Fan Expedition & Ticket Book High-Density Layout Architecture)](0130-native-emoji-avatars-japanese-rhd-solo-fan-expedition-and-ticket-book-layout-architecture.md) | 已採納 (Accepted) | 確立純原生系統 Emoji 選型（免除樂器負擔）、日本右駕規範（🦍 貝斯手駕駛座、朝前 rotate(-90)）、個人墨鏡（😎）自駕遠征與冗餘 HUD 省略，以及個人票夾里程碑無框化與儲存票根移至頂部高密度版面整合 |
| [ADR-0131: 參戰足跡動態明信片短片錄製匯出與累計里程廢除架構 (Living Postcard Tour Footprint Video Recording & Distance Omission Architecture)](0131-living-postcard-tour-footprint-video-recording-and-distance-omission-architecture.md) | 已採納 (Accepted) | 確立廢除「累計遠征距離」、540px 動態明信片（The Living Postcard）短片錄製架構、1×/2×/4× 巡演倍速時長連動契約、一鍵演出錄製與影片+PNG雙軌匯出不變式 |
| [ADR-0132: 向量畫布引擎、次秒級 1080p 視網膜巡演足跡動態短片合成架構 (Vector Canvas Engine & Sub-Second 1080p Retina Video Export Architecture)](0132-vector-canvas-engine-subsecond-retina-video-export.md) | 已被替代 (Superseded by ADR-0133) | 確立分層純向量畫布架構、次秒級離線高速轉檔、2× Retina 1080p 超高清規格、吉祥物動態與 1.5 秒落地章定格儀式感；短片功能後續由 ADR-0133 簡化回歸純 PNG 匯出 |
| [ADR-0133: 參戰足跡紀念明信片純 PNG 離線匯出、全線踏破快照與「參戰紀念」正名架構 (Tour Footprint Postcard Pure PNG Export, Completed Souvenir Snapshot & Live Memorial Architecture)](0133-tour-footprint-postcard-pure-png-export-and-live-memorial-architecture.md) | 已採納 (Accepted) | 封存瀏覽器短片錄製，回歸 100% 穩定純 PNG 離線匯出、始終匯出全線踏破完成體快照、印章正式正名為「參戰紀念」並維持累計距離剔除 |
| [ADR-0134: PWA 網路優先導航策略、建置雜湊快取版本化與邊緣標頭架構 (PWA Network-First Navigation, Dynamic Hash Cache Invalidation & Cloudflare Edge Headers Architecture)](0134-pwa-network-first-navigation-and-hash-cache-invalidation-architecture.md) | 已採納 (Accepted) | 實作 HTML 導航 Network-First 附加 1.8 秒超時自動降級、Vite 建置期注入動態雜湊版號、Cloudflare Pages _headers 邊緣標頭規範與用戶端平滑接管，徹底免除 Ctrl+R |
| [ADR-0135: 歌曲主檔官方影音收錄、現場雙軌聯動與沉浸式播放架構 (Song Master Media Embed, Live Twin-Track Linkage & Immersive Player Architecture)](0135-song-master-media-embed-and-live-twin-track-linkage-architecture.md) | 已採納 (Accepted) | 歌曲主檔擴充結構化 mv 與 live 影音欄位、支援 "MM:SS" 與秒數防呆時間戳、票根原生內嵌影音舞台（SongMediaStage）、雙軌切換、多版本選台器、現場精華區間自動暫停與 showId 場次直達 |
| [ADR-0136: 巡演與單場官方影音精華收錄、全景票券舞台與漸進式展示架構 (Tour & Show Media Digest Embed, Concert Media Stage & Progressive Enhancement Architecture)](0136-tour-and-show-media-digest-and-concert-stage-architecture.md) | 已採納 (Accepted) | 巡演主檔與單場事件擴充 media.digest 影音欄位、漸進式增強（有 Digest 始展示、無 Digest 零 DOM 污染）、共用全景演出影音舞台（ConcertMediaStage）、工具列一鍵展開與全螢幕沉浸播放 |
| [ADR-0137: PWA 版本更新提示、背景待命接管與無干擾互動式刷新架構 (PWA Version Update Notification, Waiting Lifecycle & Non-Intrusive Interactive Reload Architecture)](0137-pwa-version-update-notification-and-interactive-reload-architecture.md) | 已採納 (Accepted) | 實作 Service Worker 待命接管生命週期、三軌被動檢查（視窗喚醒/路由跳轉 15 分鐘防抖 + 60 分鐘心跳）、非阻斷式票券風提示元件（UpdateNotificationToast）與 Session 防打擾機制 |
| [ADR-0138: 歌曲主檔 Spotify 官方音源收錄、現場雙軌聯動與緊湊型播放舞台架構 (Song Master Spotify Audio Embed, Live Twin-Track Linkage & Compact Audio Stage Architecture)](0138-spotify-master-audio-stage-and-live-twin-track-architecture.md) | 已採納 (Accepted) | 歌曲主檔擴充結構化 spotify 欄位（94 首正式音源 100% 覆蓋、56 首收錄 99+ 筆跨年份現場）、22 碼 Base62 檢驗管線、票根原生內嵌緊湊型播放舞台（SpotifyAudioStage）、雙軌切換、多場次選台與 showId 場次直達 |
| [ADR-0139: 全站獨立排行殿堂分頁與歌曲導航器解耦架構 (Dedicated Leaderboard Hall & Decoupled Song Navigator Architecture)](0139-dedicated-leaderboard-hall-and-decoupled-song-navigator-architecture.md) | 已採納 (Accepted) | 確立雙軌分離架構：獨立 #/ranking 排行殿堂（前三名金銀銅頒獎台、Top 20 直式數據條、專場/音樂節/場館子榜），並全面解耦歌曲導航器（解除專輯與次數排序互斥、歌名即時搜尋、淘汰 10 首分頁膠囊） |
| [ADR-0140: 統一智慧搜尋（Omnibox）與扁平化場次場地導航架構 (Unified Omnibox Search & Flattened Show & Venue Navigation Architecture)](0140-unified-omnibox-search-and-flattened-show-venue-navigation-architecture.md) | 已採納 (Accepted) | 建立場次與場地導航頂部即時智慧搜尋框（跨巡演/活動/場館/城市），場次 Step 1 引入「全部類型」膠囊扁平化年份時間軸瀏覽，場地排行模式擴充至 18 筆網格並連動地圖都道府縣聚焦 |
| [ADR-0141: 互動式場地地圖分區都道府縣文字導覽與空間雙向連動架構 (Interactive Venue Map Regional Prefecture Text Navigator & Spatial Sync Architecture)](0141-interactive-venue-map-regional-prefecture-text-navigator-and-spatial-sync-architecture.md) | 已採納 (Accepted) | 於場地地圖全國總覽下方整合 8 大地方頁籤與分區都道府縣文字膠囊列表，支援 Hover 即時雙向地圖高亮、點擊 Spotlight 變焦下探、未踏破 4 縣史實呈現與行動端防爆版 |
| [ADR-0142: 現場影音發行與載體索引架構 (Live Releases, Video Archive Mapping & Dedicated Release Route Architecture)](0142-live-releases-and-video-archive-mapping-architecture.md) | 已採納 (Accepted) | 確立全量唱片底冊與現場投影母子架構、建立獨立現場發行主檔（data/live-releases.json）、場次聚合覆蓋模型（Show-centric Coverage）、客觀雙軌型態（獨立影音發行/影音限定盤）與載體維度解耦、單場票根卡片與 #/releases 專屬全域視圖 |
| [ADR-0143: 官方唱片封面底冊與歌曲票券封套燈箱架構 (Official Album Jacket SSOT and Song Slip Cover Lightbox Architecture)](0143-official-album-jacket-ssot-and-song-slip-cover-lightbox-architecture.md) | 已採納 (Accepted) | 確立建置期 Spotify oEmbed 封面底冊同步管線（data/songs.json spotify.coverUrl）、歌曲票券 Header 實體唱片封套（Album Jacket Card）、復古黑膠刻紋佔位回退（Vinyl Placeholder）與 640×640 Retina 高清封套燈箱（Cover Lightbox Modal） |
| [ADR-0144: 錄音室歷年發行雙軌整合與雙向深層連結架構 (Studio Discography Releases Tab & Bidirectional Deep-Link Architecture)](0144-studio-discography-releases-tab-and-bidirectional-deep-link-architecture.md) | 已採納 (Accepted) | 在 #/releases 整合現場影音與錄音室出版雙軌分頁、確立 5 種子分類過濾與型態前綴 ID（single-*, album-*, ep-*）、結構化曲目清單與演出票券直通（#/song/:id）、CoverLightboxModal 雙向深層連結與聚焦展開動畫 |
| [ADR-0145: 演出歌單曲目唱片封套懸浮名片與收據排版防護架構 (Setlist Song Jacket Hover Card & Receipt Typography Protection Architecture)](0145-setlist-song-jacket-hover-card-and-receipt-typography-architecture.md) | 已採納 (Accepted) | 堅決拒絕常駐行內縮圖以捍衛 Stage Setlist Run Sheet 控台收據排版，實作桌機 180ms 防抖迷你黑膠封套懸浮名片（SongJacketHoverCard）、無封面曲目靜默、手機端純淨直達單曲票根 |
| [ADR-0146: 支援樂手主檔、巡演編制共識差異模型與出勤檔案庫架構 (Support Lineup, Musician Master SSOT & Tour Lineup Diff Architecture)](0146-support-lineup-and-musician-master-architecture.md) | 已採納 (Accepted) | 建立全域樂手主檔（data/musicians.json）、官方一手表記原則、巡演預設陣容與單場差異補丁模型（lineupDiff）、純4人編制顯式語意（supportLineup: []）、#/musician/:id 深層連結與樂手歷年現場出勤檔案抽屜（MusicianProfileDrawer） |
| [ADR-0147: 海外副聯多國幾何錨點重新校準與全庫場館地圖邊界不變式門禁 (Overseas Asia Inset Geometric Anchor Recalibration & Venue Containment Invariants)](0147-overseas-asia-inset-geometric-anchor-recalibration-and-venue-containment-invariants.md) | 已採納 (Accepted) | 廢止局部單點錨定、確立海外副聯地理外框幾何擬合模型（台灣中心南投 23.9°N 對齊路徑中心、台北小巨蛋校準至北台灣 y≈69；韓國首爾與高陽校準至西北部 y≈62）、與建立全庫 347 實體場館 SVG 邊界包含自動化門禁 |
| [ADR-0148: 總館入場主票券門面與六大典藏目錄存根架構 (Master Admission Pass Landing & Six Catalog Index Stubs Architecture)](0148-master-admission-pass-landing-and-catalog-index-stubs-architecture.md) | 已採納 (Accepted) | 首頁重塑為實體總館入場主票券（手撕和紙膠帶、等寬規格表、撕票缺口、主 CTA 首屏前移、自動最新巡演與排除存根場次之隨機抽票）與 6 格緊湊典藏目錄存根（含票夾零計數金徽章） |
| [ADR-0149: 巡演時代主題色、高對比深淺校色與官方特設頁直達架構 (Tour Era Accent Theming & Official Site Link Architecture)](0149-tour-era-accent-theming-and-official-site-link-architecture.md) | 已採納 (Accepted) | 確立巡演時代主題色（Tour Era Accent）點綴與紙膠帶層動態切換架構、嚴格一手考據與官方金靜默回退、淺／深模式雙組校色與 WCAG AA 自動門禁、單場紀念票根同步換色與官方特設頁直達按鈕 |
| [ADR-0150: 發行作品主題色與歌曲封套色彩一致架構 (Release Accent Theming & Jacket-Theme Parity Architecture)](0150-release-accent-theming-and-jacket-theme-parity-architecture.md) | 已採納 (Accepted) | 將主題色擴充至 `data/discography.json` 發行作品層級，歌曲依一手首發優先權與 Jacket-Theme Parity（含合作單曲）自動繼承並離線校準 WCAG AA，未發行曲與 `#/releases` 總覽維持經典 Stage Gold |
| [ADR-0151: 巨蛋巡演正名、尚未演出場次邊界與巡演防爆雷模式 (Dome Tour Inclusion, Upcoming Show Boundary & Tour Spoiler-Guard Architecture)](0151-upcoming-shows-dome-tour-and-spoiler-guard.md) | 已採納 (Accepted) | 正式納入巨蛋巡演（Dome Tour）、以 JST 日期動態區分尚未演出場次與歷史存根、隔離未開演統計與票夾打卡，並建立預設開啟且單場獨立解鎖之巡演防爆雷模式 |
