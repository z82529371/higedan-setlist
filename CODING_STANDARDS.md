# Coding Standards

Engineering standards, judgement baselines, and module test seams for code review and implementation.

## 1. Zero-Backend & Static Purity (ADR-0123)

- **Pure Client-Side**: This application is a 100% static client-side SPA hosted on Cloudflare Pages. It has zero backend runtime, zero serverless databases (e.g. D1), and zero external form webhooks.
- **Browser-Native Primitives**: When addressing client capabilities or system-level limitations (e.g. unconfigured desktop email clients), strictly choose browser-native web primitives (`mail.google.com` Web Compose, Clipboard API, Web Share API, deep URL hashes) over external SaaS services or backend proxies.
- **Zero Secrets**: Never introduce `.env` secrets or client-side API keys. Public static assets and client-side data sync (`pnpm sync`) drive all application state.

## 2. Fan Experience & Consumer-Friendly Copy

- **No Developer or Technical Layout Jargon**: Never expose engineer-facing mechanics or internal layout specifications in UI copy, modals, or user alerts.
  - *Avoid*: `JSON 備份還原`, `Schema 驗證錯誤`, `Payload`, `Database`, `Envelope`, `HTTP 500`, `// 540PX`, `540px`, `遠征踏破`.
  - *Adopt*: `備份紀錄`, `轉移紀錄`, `檔案格式不符`, `請檢查網路連線`, clean titles without internal dimension suffixes, `參戰紀念` (`LIVE MEMORIAL`).
- **Commemorative Card Export Modals Ergonomics**: Modals dedicated to saving commemorative cards (such as `MilestoneCardModal`) must stay focused on souvenir preview and one-click export (`exportElementToPng`). Never clutter export modal toolbars with player transport widgets (playback speed selectors `[1×][2×][4×]`, timeline scrubbers, replay loops) — interactive playback belongs exclusively in primary exploration views (e.g. `TicketBookFootprintMap`).
- **Low-Friction Interactions**: Minimize steps required for fan participation. Forms must provide immediate copy-to-clipboard or direct compose fallbacks with instant visual feedback.

## 3. Ticket Aesthetic & Judgement Baselines (DESIGN.md)

Mechanical token bans (`rounded-xl/2xl/3xl`, `backdrop-blur-*`, `shadow-md/lg/xl/2xl`, `active:scale-*`, `hover:scale-*`, arbitrary hex `text-[#...]`, and decorative UI emojis) plus `site/index.html` pre-hydration parity (`--color-paper`, `.notebook-grid`, `.pre-load-topbar`) are enforced automatically by `tests/invariants/design-tokens.test.js` during `pnpm check` and `pnpm check:fast`. Review and implementation focus on the judgement baselines below:

- **Archival Editorial Tone**: Maintain dry, authoritative stage-sheet / Japanese concert-program phrasing across all 4 locales; avoid SaaS marketing verbs and KPI-pill dashboard layouts.
- **Visual Hierarchy**: Use `rounded-[3px]` for tickets, badges, and overlays, zero-blur hard shadows, and `font-mono` (`tabular-nums`) for numbers, dates, codes, and setlist cues (The Cue Monospace Rule).
- **Atomic Show Date Invariant**: Whenever rendering a show date alongside a venue or city name, keep the date in a dedicated `font-mono whitespace-nowrap shrink-0` span and apply `truncate` only to the sibling venue/city span so dates never clip or wrap.
- **540px Postcard & Ticket Slip Mobile Fluidity**: Components intended for standard 540px offline export must remain 100% fluid on mobile screens (`w-full max-w-[540px]`, never fixed `w-[540px]`), resilient across 360px–390px viewports.
- **Contrast**: Small text (<14px) and badge labels must meet AAA 7:1 contrast using semantic theme ink tokens (`text-ink`, `text-ink-muted`).
- **Mobile Drawer Confinement Rule (ADR-0140)**: Cap `FilterDrawer` mobile venue list capacity to 10 items per page (desktop 18-item 3×6 grid) to prevent vertical scrolling blowout.
- **UI Chrome Icons vs. Domain Symbols**: Use `ArchivalIcons.jsx` SVGs for all UI chrome (buttons, modal tabs, search group headers, calendar/location indicators); preserve intentional domain symbols (`🌱` for Shimane hometown sanctuary, `✂ ──` for vintage ticket scissor marks) and assert `data-testid` or `<svg` rather than raw emoji literals in UI tests.
- **Leaderboard Podium & Bar Discipline (ADR-0139)**: Podium badges (#1 gold, #2 silver, #3 bronze) and horizontal percentage bars must use semantic `@theme` tokens (`bg-paper`, `bg-band`, `bg-line-soft`, `text-ink`, `border-ink/20`) with >= 7:1 AAA contrast in small text.

## 4. Multi-Lingual Parity (ADR-0107, ADR-0112)

- **Symmetric i18n**: All user-facing strings must be added simultaneously across all 4 supported locales:
  - Traditional Chinese (`zh-TW.js`)
  - Japanese (`ja.js`)
  - English (`en.js`)
  - Korean (`ko.js`)
- **No Bare CJK**: All JSX templates must use `t("...")` keys; bare CJK text outside locale files is forbidden and blocked by `pnpm check:i18n`.

## 5. Empirical Geographic Data & Geocoding Provenance (ADR-0124, ADR-0147)

- **No LLM-Memorized Coordinates**: Never estimate or hardcode `lat`/`lng` or `address` in `data/venue-profiles.json` from LLM parametric memory. Every physical venue must store both verified 4-decimal WGS84 `lat`/`lng` and its official `address` (starting with the Japanese `都道府県` for domestic venues).
- **Authoritative Geocoding Recipe**:
  1. **Wikipedia GeoData API**: Query `https://{ja|en}.wikipedia.org/w/api.php?action=query&titles=...&redirects=1&prop=coordinates&colimit=500&format=json` (always pass `&colimit=500`; default `10` truncates batched queries).
  2. **GSI Japan Official Address & Reverse Geocoder**: `msearch.gsi.go.jp/address-search/AddressSearch?q=...` is strictly a street-address (`都道府県+市区町村+町丁・番地`) geocoder — never pass raw POI/venue names (causes substring false-positives in wrong prefectures). Pair coordinates with `msearch.gsi.go.jp/reverse-geocoder/LonLatToAddress` + `maps.gsi.go.jp/js/muni.js` (`GSI.MUNI_ARRAY`) to verify exact municipality and chome.
  3. **Overseas Venues**: Use `nominatim.openstreetmap.org` with a descriptive `User-Agent` header. Do not use `photon.komoot.io` (connection timeouts).
- **Overseas Asia Inset Dual-Axis Adaptive Projection (ADR-0147)**: When calibrating `OVERSEAS_COUNTRY_ANCHORS` in `site/src/lib/venue-map.js`, never use the Japanese standard parallel ($\cos 36^\circ$) or a single isotropic scale that distorts regional aspect ratio. Use the country's native standard parallel $\phi_0$ and decoupled horizontal ($S_x$) and vertical ($S_y$) scales calculated from the SVG path bounding box, ensuring faithful sub-national placement (e.g. Taipei in Taipei Basin `(201.51, 65.35)`, Seoul/Goyang in Northwest South Korea `(70.02, 60.50)`). All 347 physical venues must strictly pass the regional SVG bounding box containment invariant (`tests/invariants/venue-profiles.test.js`).
- **Live Show & Setlist Provenance**: Every backfilled `opensAt`, `startsAt`, `setlist`, or `title` must be verified against an accessible primary/archival source (`node site/scripts/fetch-text.mjs <url>`, Wayback Machine snapshot, or user-supplied photo) and immediately append the direct resolved URL to the show's `sourceUrls` (use Wayback URLs when the original link is down; never guess from search summaries alone). Before writing a `setlist` for in-store, TV, or radio appearances, verify whether the event had multiple parts (第1部／第2部) or collaborations.

## 6. Core Domain Seams & Test Map (`/tdd` & `/implement`)

When proposing and testing public seams during `/tdd` or `/implement`, target these canonical module boundaries and test suites:

| Domain Module (`site/src/lib/`) | Public Seam / Export | Target Test Suite (`site/tests/`) |
| :--- | :--- | :--- |
| `domain.js` | `buildIndex` (`allSongs` = catalog/routing/search/header counts; `allUsedSongs` = live-unlockable repertoire & ranking), `computeTourStatistics`, `defaultShowId`, `getSongAlbum` | `tests/ui/tour-statistics.test.js`, `tests/pipeline/canonical-titles.test.js` |
| `tour-theme.js` | `resolveRouteEraTheme`, `buildThemeCssVars`, `resolveMemorialAccent`, `isValidEraTheme` | `tests/pipeline/tour-theme.test.js`, `tests/ui/tour-theme-ui.test.js` |
| `resolve.js` | `resolve`, `assignCues`, `encoreStartOrderOf` | `tests/pipeline/resolve-monotonicity.test.js` |
| `routes.js` | `parseRoute`, `routeHash`, `localeHref` | `tests/invariants/design-tokens.test.js`, `tests/ui/route-machine.test.js`, `tests/ui/i18n-foundation.test.js` |
| `route-resolver.js` | `resolveRoute`, `resolveVenueKey` | `tests/ui/route-machine.test.js` |
| `ticket-book.js` | `loadTicketBook`, `toggleShowAttended`, `exportBackupFile`, `parseTransferCode` | `tests/ui/ticket-book.test.js` |
| `ticket-book-milestones.js` | `computeTicketBookMilestones`, `buildAlbumGroups` (must share `compareSongsByReleaseOrder` with `SongNavigator`) | `tests/ui/ticket-book-milestones.test.js` |
| `feedback.js` | `buildSetlistMailto`, `buildGmailWebComposeUrl`, `buildLeadFallbackText`, `buildGitHubLeadIssueUrl` | `tests/pipeline/feedback-lead.test.js`, `tests/ui/lead-drop-modal.test.js` |
| `locales/venues.js` | `localizeVenue`, `getNativeVenue`, `resolveVenueCanonical`, `matchVenue` | `tests/ui/venue-localization.test.js`, `tests/invariants/venue-profiles.test.js` |
| `venue-map.js` | `projectLatLngToSvg`, `buildPrefectureMapStats`, `computeSpiderfyOffsets`, `buildJourneySequence`, `resolveMapTarget`, `formatMapBadgeLabel` | `tests/pipeline/venue-map.test.js`, `tests/invariants/venue-profiles.test.js`, `tests/ui/venue-map-ui.test.js` |
| `japan-map-paths.js` | `JAPAN_PREFECTURE_PATHS`, `OVERSEAS_INSET_COUNTRIES`, `getZoomViewBox` | `tests/pipeline/venue-map.test.js`, `tests/ui/venue-map-ui.test.js` |
| `song-media.js` | `parseTimestamp`, `formatTimestamp`, `buildYouTubeEmbedUrl`, `buildYouTubeWatchUrl`, `extractSongMedia`, `extractConcertMedia`, `resolveActiveMedia` | `tests/pipeline/song-media.test.js`, `tests/ui/song-media-modal.test.js` |
| `song-release.js` | `SINGLE_EP_PROVENANCE`, `getSongReleaseId`, `getSongReleaseProvenance`, `compareSongsByReleaseOrder` | `tests/pipeline/discography.test.js`, `tests/ui/song-navigator.test.js` |
| `discography.js` | `buildDiscographyIndex`, `DISCOGRAPHY_CATEGORY_LABELS` | `tests/pipeline/discography.test.js` |
| `spotify.js` | `validateSpotifyTrackId`, `buildSpotifyEmbedUrl` | `tests/pipeline/spotify.test.js` |
| `ranking.js` | `computeRankings` | `tests/pipeline/ranking.test.js`, `tests/ui/ranking-page.test.js`, `tests/ui/ranking-route.test.js` |
| `pwa.js` | `registerServiceWorker`, `unregisterServiceWorkers`, `subscribeUpdateAvailable`, `applyServiceWorkerUpdate` | `tests/invariants/pwa-invariants.test.js`, `tests/ui/update-notification-toast.test.js` |
| `components/slips/SongJacketHoverCard.jsx` | `SongJacketHoverCard` (ADR-0145) | `tests/ui/song-jacket-hover-card.test.js` |
| `components/slips/ShowSlip.jsx` | `ShowSlip` (ticket slip & TV episode headline display) | `tests/ui/show-slip.test.js` |
| `components/navigators/ShowNavigator.jsx` | `ShowNavigator` (archive show & unit capsule selector) | `tests/ui/` |
| `components/map/VenueExplorerMap.jsx` / `JourneyRouteMap.jsx` | `VenueExplorerMap`, `JourneyRouteMap` (split from `VenueMapCanvas.jsx`) | `tests/ui/venue-map-ui.test.js`, `tests/ui/band-animal-avatars.test.js`, `tests/e2e/smoke.spec.js` |

- **Dynamic Live-Fixture Assertions**: Tests running against live `data/` fixtures (`allShows`, `allVenues`, `allSongs`) must derive expected counts dynamically from the loaded dataset (e.g. `allShows.filter(...)`) rather than hardcoding global totals that break when new valid records are added. Reserve exact hardcoded counts for closed historical units (e.g. a completed tour's show count).

Data validation and agent utility scripts live under `site/scripts/` (e.g. `site/scripts/validate-data.mjs`, `site/scripts/sync-data.mjs`, `site/scripts/fetch-text.mjs`).
