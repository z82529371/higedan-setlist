import { useState, useMemo } from "react";
import { useI18n } from "../../lib/i18n.jsx";
import { useTicketBook } from "../../lib/ticket-book.js";
import { showDate, formatShowTime, formatShowVenueCity } from "../../lib/domain.js";
import { routeHash, localeHref } from "../../lib/routes.js";
import { TicketPerforationDivider, TicketBarcodeFooter } from "../slips/TicketCommon.jsx";
import { computeTicketBookMilestones } from "../../lib/ticket-book-milestones.js";
import { TicketBookMilestoneDashboard } from "./TicketBookMilestoneDashboard.jsx";
import { MilestoneCardModal } from "./MilestoneCardModal.jsx";
import { TicketBookTransferModal } from "./TicketBookTransferModal.jsx";
import { LiveSongChecklistDrawer } from "./LiveSongChecklistDrawer.jsx";
import { MemorialCardModal } from "../MemorialCardModal.jsx";
import { assignCues } from "../../lib/resolve.js";
import { ArchiveFooter } from "../layout/ArchiveFooter.jsx";
import { BrandPageHeader } from "../common/BrandPageHeader.jsx";
import { LEDGER_ARTICLE } from "../../lib/constants.js";
import {
  CalendarIcon,
  CameraIcon,
  MusicNoteIcon,
  SearchIcon,
  TicketIcon,
  VenuePinIcon,
} from "../common/ArchivalIcons.jsx";

export function TicketBookPage({
  unitData,
  showById,
  unitIdByShowId,
  allUsedSongs,
  allVenues,
  storage,
  onSelectShow,
  onReturnArchive,
  onReturnHome,
  initialYear = "all",
  initialKeyword = "",
  initialFilterSongId = null,
  initialMemorialShowId = null,
  initialMemorialImageUrl = null,
}) {
  const { t, locale } = useI18n();
  const { count, attendedShows, remove } = useTicketBook({ storage });

  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [searchKeyword, setSearchKeyword] = useState(initialKeyword);
  const [selectedSongId, setSelectedSongId] = useState(initialFilterSongId);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isSongChecklistOpen, setIsSongChecklistOpen] = useState(false);
  const [memorialShowId, setMemorialShowId] = useState(initialMemorialShowId);
  const [mobileTab, setMobileTab] = useState("timeline");
  const [showAllTimelineOnMobile, setShowAllTimelineOnMobile] = useState(false);
  const [pendingRemoveKey, setPendingRemoveKey] = useState(null);

  const milestones = useMemo(() => {
    return computeTicketBookMilestones({
      attendedShows,
      unitData,
      showById,
      unitIdByShowId,
      allUsedSongs,
    });
  }, [attendedShows, unitData, showById, unitIdByShowId, allUsedSongs]);

  const enrichedShows = milestones.enrichedShows;

  // Extract list of unique years from attended shows
  const availableYears = useMemo(() => {
    const years = new Set(
      enrichedShows
        .map((s) => s.year)
        .filter((y) => y && y !== "9999")
    );
    return Array.from(years).sort().reverse();
  }, [enrichedShows]);

  // Selected song title lookup for active filter indicator
  const selectedSongTitle = useMemo(() => {
    if (!selectedSongId) return null;
    const song = (allUsedSongs || []).find((s) => s.id === selectedSongId);
    return song?.title || song?.name || selectedSongId;
  }, [selectedSongId, allUsedSongs]);

  // Apply Year, Song, and Keyword filters (including localized venue and city names)
  const filteredShows = useMemo(() => {
    let list = enrichedShows;
    if (selectedYear !== "all") {
      list = list.filter((item) => item.year === selectedYear);
    }
    if (selectedSongId) {
      list = list.filter((item) =>
        Array.isArray(item.setlist) && item.setlist.some((it) => it && it.songId === selectedSongId)
      );
    }
    const q = searchKeyword.trim().toLowerCase();
    if (q) {
      list = list.filter((item) => {
        const locVenue = item.show ? formatShowVenueCity(item.show, t, locale).toLowerCase() : "";
        return (
          item.title?.toLowerCase().includes(q) ||
          item.shortTitle?.toLowerCase().includes(q) ||
          item.venue?.toLowerCase().includes(q) ||
          item.city?.toLowerCase().includes(q) ||
          locVenue.includes(q) ||
          item.date?.includes(q) ||
          item.entry.notes?.toLowerCase().includes(q) ||
          item.entry.seat?.toLowerCase().includes(q)
        );
      });
    }
    return list;
  }, [enrichedShows, selectedYear, selectedSongId, searchKeyword, t, locale]);

  const handleResetFilters = () => {
    setSelectedYear("all");
    setSearchKeyword("");
    setSelectedSongId(null);
  };

  // Memoized show setlist & metadata for in-place MemorialCardModal export (Issue #43)
  const activeMemorialData = useMemo(() => {
    if (!memorialShowId) return null;
    const item = enrichedShows.find((s) => s.entry.showKey === memorialShowId);
    const rawShow = showById?.get ? showById.get(memorialShowId) : showById?.[memorialShowId];
    const show =
      rawShow ||
      item?.show ||
      (item
        ? {
            id: item.entry.showKey,
            date: item.date,
            title: item.title,
            venue: item.venue,
            city: item.city,
            prefecture: item.prefecture,
          }
        : null);

    const unitId =
      (unitIdByShowId?.get ? unitIdByShowId.get(memorialShowId) : unitIdByShowId?.[memorialShowId]) ||
      null;
    const ud = unitId && unitData?.get ? unitData.get(unitId) : unitId ? unitData?.[unitId] : null;
    const unit = ud?.unit || item?.unit || null;

    const items = ud?.full?.get ? (ud.full.get(memorialShowId) || []) : (ud?.full?.[memorialShowId] || []);
    const rawMain = [];
    const rawEnc = [];
    for (const i of items) (i.encore ? rawEnc : rawMain).push(i);
    const main = assignCues(rawMain, "M");
    const enc = assignCues(rawEnc, "EN");

    const showList = unit?.shows || [];
    const showIndex = showList.findIndex((x) => x.id === memorialShowId);
    const totalShows = showList.length || 1;

    return {
      show,
      unit,
      main,
      enc,
      showIndex: showIndex >= 0 ? showIndex : 0,
      totalShows,
    };
  }, [memorialShowId, enrichedShows, showById, unitIdByShowId, unitData]);

  const MOBILE_TIMELINE_INITIAL_COUNT = 8;
  const hasActiveFilter =
    selectedYear !== "all" || Boolean(selectedSongId) || searchKeyword.trim() !== "";
  const shouldCollapseMobile = !hasActiveFilter && !showAllTimelineOnMobile;

  const mobileTabBar =
    attendedShows.length > 0 ? (
      <div
        role="tablist"
        aria-label={t("ticketBook.mobileTimelineNav", "票夾檢視切換")}
        data-testid="ticket-book-mobile-tabs"
        className="mt-3 grid grid-cols-2 rounded-[4px] border-[1.5px] border-ink bg-paper p-0.5 gap-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "timeline"}
          data-testid="ticket-book-tab-timeline"
          onClick={() => setMobileTab("timeline")}
          className={`flex items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 font-mono text-[12px] font-bold transition-colors cursor-pointer ${
            mobileTab === "timeline"
              ? "bg-ink text-paper shadow-2xs"
              : "text-ink/75 hover:text-ink hover:bg-tape-tint/50"
          }`}
        >
          <TicketIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{t("ticketBook.tabTimeline", "參戰時間軸")}</span>
          <span className="opacity-80">({count})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "insights"}
          data-testid="ticket-book-tab-insights"
          onClick={() => setMobileTab("insights")}
          className={`flex items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 font-mono text-[12px] font-bold transition-colors cursor-pointer ${
            mobileTab === "insights"
              ? "bg-ink text-paper shadow-2xs"
              : "text-ink/75 hover:text-ink hover:bg-tape-tint/50"
          }`}
        >
          <VenuePinIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{t("ticketBook.tabInsights", "足跡與高頻曲")}</span>
        </button>
      </div>
    ) : null;

  return (
    <div className="mx-auto max-w-[960px] px-3 sm:px-6 pt-8 pb-12 sm:py-8">
      {/* Main Archival Ledger Card */}
      <article className={LEDGER_ARTICLE}>
        {/* Ticket Book Header Title Block */}
        <header className="flex flex-col items-center text-center pb-3 sm:pb-4">
          <BrandPageHeader
            align="center"
            subBrand="TICKET BOOK"
            sectionLabel={t("ticketBook.title", "我的巡演票夾")}
            subtitle={t("ticketBook.subtitle", "記錄你的每場參戰軌跡，珍藏專屬於你的現場回憶")}
          />

          {/* Stats Stamp & Top-Level Action Bar */}
          <div className="mt-2.5 sm:mt-3 flex flex-col items-center gap-2.5 w-full">
            <span
              data-testid="ticket-book-total-badge"
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-ink/30 bg-tape px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-band-ink"
            >
              <span>{t("ticketBook.totalAttended", "累計參戰 {count} 場", { count })}</span>
            </span>

            <div className="w-full max-w-[380px] sm:max-w-none grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-2">
              <button
                type="button"
                data-testid="generate-summary-card-btn"
                onClick={() => setIsSummaryModalOpen(true)}
                className="col-span-2 sm:order-2 inline-flex items-center justify-center gap-1.5 rounded-[3px] bg-band text-band-ink font-mono text-[12px] font-bold px-4 py-1.5 min-h-[36px] sm:min-h-0 border border-ink/40 shadow-xs hover:brightness-105 transition-colors cursor-pointer touch-stamp"
                title={t("ticketBook.generateCard", "產生生涯總結小卡")}
              >
                <span>{t("ticketBook.generateCard", "產生生涯總結小卡")}</span>
                <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                data-testid="milestone-coverage-cta"
                onClick={() => setIsSongChecklistOpen(true)}
                className="sm:order-1 inline-flex items-center justify-center gap-1.5 rounded-[3px] bg-paper text-ink font-mono text-[11px] sm:text-[12px] font-bold px-3 py-1.5 min-h-[36px] sm:min-h-0 border border-ink/30 hover:border-ink hover:bg-tape-tint/50 transition-colors cursor-pointer touch-stamp"
                title={t("ticketBook.viewChecklist", "查看現場曲庫解鎖成就圖鑑")}
              >
                <MusicNoteIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{t("ticketBook.viewChecklistCta", "查看圖鑑 ↗")}</span>
              </button>
              <button
                type="button"
                data-testid="ticket-book-backup-trigger"
                onClick={() => setIsTransferModalOpen(true)}
                className="sm:order-3 inline-flex items-center justify-center gap-1.5 rounded-[3px] border border-ink/30 bg-paper px-3 py-1.5 min-h-[36px] sm:min-h-0 font-mono text-[11px] sm:text-[12px] font-bold text-ink hover:bg-tape-tint touch-stamp transition-colors cursor-pointer"
                title={t("ticketBook.backupTriggerTitle", "備份或跨裝置轉移您的票夾紀錄")}
              >
                <span aria-hidden="true">⇄</span>
                <span>{t("ticketBook.backupTrigger", "備份與轉移")}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Perforation Divider */}
        <TicketPerforationDivider />

        {/* Dynamic Career Milestones Dashboard (Issue #37, #46, #54) */}
        <div className="mt-3 sm:mt-6">
          <TicketBookMilestoneDashboard
            milestones={milestones}
            onOpenSongChecklist={() => setIsSongChecklistOpen(true)}
            enrichedShows={enrichedShows}
            allVenues={allVenues}
            onSelectShow={onSelectShow}
            storage={storage}
            mobileTab={attendedShows.length === 0 ? "timeline" : mobileTab}
            mobileTabBar={mobileTabBar}
          />
        </div>

        {/* Case 1: Empty State (0 shows attended) */}
        {attendedShows.length === 0 ? (
          <div
            data-testid="ticket-book-empty-state"
            className="my-6 sm:my-8 flex flex-col items-center text-center p-6 sm:p-10 rounded-[3px] border-[1.5px] border-dashed border-ink/30 bg-paper/60"
          >
            <div className="w-14 h-14 rounded-full bg-tape/40 border border-ink/20 flex items-center justify-center mb-3 shadow-2xs">
              <TicketIcon className="w-7 h-7 text-ink" />
            </div>
            <h2 className="m-0 font-display text-[16px] sm:text-[20px] font-bold text-ink">
              {t("ticketBook.emptyTitle", "尚未登錄任何參戰紀錄")}
            </h2>
            <p className="mt-2.5 mb-5 text-[13px] sm:text-[14px] text-muted max-w-[480px] leading-relaxed">
              {t("ticketBook.emptyDesc", "在任何場次的演出票根（ShowSlip）點擊「我參加過」，即可將現場回憶登錄至巡演票夾中！")}
            </p>
            {(onReturnArchive || onReturnHome) && (
              <button
                type="button"
                data-testid="ticket-book-explore-cta"
                onClick={onReturnArchive || onReturnHome}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[3px] bg-band text-band-ink font-bold text-[13px] sm:text-[14px] border-[1.5px] border-ink shadow-xs hover:brightness-105 transition-colors cursor-pointer touch-stamp"
              >
                <span>{t("ticketBook.exploreCta", "開始探索演出場次")}</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        ) : (
          /* Case 2: Filter Toolbar & Attended Shows Timeline (Mobile: visible in Timeline tab) */
          <div className={mobileTab === "timeline" ? "block space-y-3.5 sm:space-y-5" : "hidden sm:block space-y-5"}>
            {/* Filter & Live Search Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-paper/60 p-2.5 sm:p-3 rounded-[3px] border border-line-soft">
              {/* Year Selector & Song Filter Badge */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="ticket-book-year-select" className="shrink-0 font-mono text-[11px] font-bold text-muted uppercase flex items-center">
                    <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
                  </label>
                  <select
                    id="ticket-book-year-select"
                    data-testid="ticket-book-year-filter"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="rounded border border-ink/30 bg-card px-2.5 py-1.5 font-mono text-[12px] font-bold text-ink shadow-2xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-band"
                  >
                    <option value="all">{t("ticketBook.filterAllYears", "全部年份")}</option>
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedSongId && (
                  <div
                    data-testid="ticket-book-active-song-filter"
                    className="inline-flex items-center gap-1.5 rounded-[3px] border border-ink/40 bg-tape px-2.5 py-1 text-[11px] sm:text-[12px] font-bold text-band-ink shadow-2xs"
                  >
                    <MusicNoteIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {t("ticketBook.filterSongPrefix", "篩選曲目：")}
                      {selectedSongTitle}
                    </span>
                    <button
                      type="button"
                      data-testid="clear-song-filter-btn"
                      onClick={() => setSelectedSongId(null)}
                      className="ml-1 text-muted hover:text-ink font-bold cursor-pointer"
                      title={t("ticketBook.clearSongFilter", "清除曲目篩選")}
                      aria-label={t("ticketBook.clearSongFilter", "清除曲目篩選")}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              {/* Keyword Search Input */}
              <div className="relative flex-1 max-w-full sm:max-w-[340px]">
                <SearchIcon className="w-3.5 h-3.5 text-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  data-testid="ticket-book-search-input"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder={t("ticketBook.searchPlaceholder", "搜尋巡演、場館或城市關鍵字...")}
                  className="w-full rounded border border-ink/30 bg-card pl-8 pr-7 py-1.5 text-[12px] text-ink placeholder:text-muted/60 shadow-2xs focus:outline-none focus:ring-1 focus:ring-band"
                />
                {searchKeyword && (
                  <button
                    type="button"
                    onClick={() => setSearchKeyword("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-ink font-bold text-xs"
                    aria-label={t("ticketBook.clearFilter", "清除篩選")}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Filter Results Status */}
            <div className="flex items-center justify-between text-[11px] font-mono text-muted px-1">
              <span>{t("ticketBook.timeline", "參戰時間軸")}</span>
              <span>
                {filteredShows.length} / {count}
              </span>
            </div>

            {/* Zero Filter Matches State */}
            {filteredShows.length === 0 ? (
              <div
                data-testid="ticket-book-no-match"
                className="my-8 py-8 px-4 text-center rounded-[4px] border border-dashed border-line-soft bg-paper/30"
              >
                <p className="font-bold text-[14px] text-ink m-0">
                  {t("ticketBook.noFilterMatch", "無符合條件的參戰場次")}
                </p>
                <p className="text-[12px] text-muted mt-1 mb-3">
                  {t("ticketBook.noFilterMatchDesc", "嘗試更換搜尋關鍵字或年份篩選。")}
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-3 py-1 rounded bg-card border border-ink/30 font-mono text-[11px] font-bold text-ink shadow-2xs hover:bg-tape-tint cursor-pointer transition-colors"
                >
                  {t("ticketBook.clearFilter", "清除篩選")}
                </button>
              </div>
            ) : (
              /* Timeline Items (Archival Logbook grouped by Year) */
              <div className="space-y-4">
                {(() => {
                  const groups = [];
                  let currentGroup = null;
                  filteredShows.forEach((item, idx) => {
                    const yr = item.year && item.year !== "9999" ? item.year : "----";
                    if (!currentGroup || currentGroup.year !== yr) {
                      currentGroup = { year: yr, entries: [] };
                      groups.push(currentGroup);
                    }
                    currentGroup.entries.push({ item, idx });
                  });

                  return groups.map((group) => {
                    const allHiddenOnMobile =
                      shouldCollapseMobile &&
                      group.entries.every(({ idx }) => idx >= MOBILE_TIMELINE_INITIAL_COUNT);

                    return (
                      <section
                        key={group.year}
                        className={allHiddenOnMobile ? "hidden sm:block" : ""}
                      >
                        {/* Year Group Header */}
                        <div className="flex items-center justify-between px-1 pb-1.5 font-mono text-[11px] font-bold text-muted">
                          <span className="text-ink font-black tracking-wider text-[12px]">
                            {group.year}
                          </span>
                          <span className="tabular-nums">
                            {t("ticketBook.showsUnit", "{count} 場", { count: group.entries.length })}
                          </span>
                        </div>

                        <div className="divide-y divide-line-soft/70 rounded-[3px] border border-line-soft bg-card overflow-hidden">
                          {group.entries.map(({ item, idx }) => {
                            const showKey = item.entry.showKey;
                            const formattedDate = item.show ? showDate(item.show, locale) : item.date;
                            const timeLabel = item.show ? formatShowTime(item.show, locale) : null;
                            const placeLabel = item.show ? formatShowVenueCity(item.show, t, locale) : item.venue;
                            const isHiddenOnMobile = shouldCollapseMobile && idx >= MOBILE_TIMELINE_INITIAL_COUNT;
                            const monthDayMatch = String(item.date || "").match(/^\d{4}-(\d{2}-\d{2})/);
                            const monthDay = monthDayMatch ? monthDayMatch[1].replace("-", "/") : formattedDate;
                            const weekdayMatch = String(formattedDate || "").match(/[（(]([^）)]+)[）)]/);
                            const weekdayLabel = weekdayMatch ? weekdayMatch[1] : null;

                            return (
                              <div
                                key={showKey}
                                data-testid={`timeline-item-${showKey}`}
                                className={`${
                                  isHiddenOnMobile ? "hidden sm:block " : ""
                                }group hover:bg-tape-tint/20 transition-colors`}
                              >
                                <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[56px_1fr_auto] items-center gap-x-2.5 sm:gap-x-3.5 gap-y-1 px-3 py-2.5 sm:px-3.5 sm:py-2.5">
                                  {/* Date: Inline on Mobile, Stamp Box on Desktop */}
                                  <div className="col-start-1 row-start-1 sm:row-span-2">
                                    <span className="sm:hidden font-mono text-[12px] font-black text-ink tabular-nums">
                                      {monthDay}
                                      {weekdayLabel ? `（${weekdayLabel}）` : ""}
                                      {timeLabel ? <span className="font-normal text-muted ml-1.5">{timeLabel}</span> : null}
                                    </span>
                                    <div className="hidden sm:block w-14 text-center rounded-[3px] border border-line-soft bg-paper/70 py-1 px-1">
                                      <div className="font-mono text-[13px] font-black text-ink leading-none tabular-nums">
                                        {monthDay}
                                      </div>
                                      {(weekdayLabel || timeLabel) && (
                                        <div className="font-mono text-[10px] font-bold text-muted leading-none mt-1 truncate">
                                          {weekdayLabel || timeLabel}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Show Info (Full Width on Mobile, Center Column on Desktop) */}
                                  <a
                                    href={localeHref(routeHash.show(showKey), locale)}
                                    data-testid={`view-ticket-btn-${showKey}`}
                                    onClick={(e) => {
                                      if (onSelectShow) {
                                        e.preventDefault();
                                        onSelectShow(showKey);
                                      }
                                    }}
                                    className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:row-span-2 min-w-0 no-underline text-inherit cursor-pointer"
                                    title={t("ticketBook.viewShowSlip", "查看票根")}
                                  >
                                    <h3 className="m-0 font-display text-[14px] font-bold text-ink leading-snug break-words group-hover:text-pool group-hover:underline transition-colors">
                                      {item.title}
                                    </h3>

                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-[12px] text-muted">
                                      <span className="inline-flex items-center gap-1 min-w-0">
                                        <VenuePinIcon className="w-3 h-3 shrink-0" />
                                        <span className="font-medium text-ink/90 break-words">{placeLabel}</span>
                                      </span>
                                      {item.prefecture && (
                                        <span className="hidden sm:inline text-[11px] text-muted">
                                          ({t(`prefectures.${item.prefecture}`, item.prefecture)})
                                        </span>
                                      )}
                                      {timeLabel && weekdayLabel && (
                                        <span className="hidden sm:inline font-mono text-[11px] text-muted tabular-nums">
                                          · {timeLabel}
                                        </span>
                                      )}
                                      {item.isUpcoming && (
                                        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold bg-paper text-muted border border-line-soft leading-none">
                                          {t("showExtra.upcomingBadge", "尚未演出")}
                                        </span>
                                      )}
                                      {item.entry.seat && (
                                        <span className="inline-flex items-center font-mono text-[10px] text-ink bg-paper px-1.5 py-0.5 rounded-[3px] border border-line-soft leading-none">
                                          {item.entry.seat}
                                        </span>
                                      )}
                                    </div>

                                    {item.entry.notes && (
                                      <div className="mt-1 border-l-2 border-band pl-2 text-[11px] text-ink/90 font-sans line-clamp-2">
                                        {item.entry.notes}
                                      </div>
                                    )}
                                  </a>

                                  {/* Actions: Top-Right on Mobile, Right Column on Desktop */}
                                  <div className="col-start-2 row-start-1 sm:col-start-3 sm:row-span-2 justify-self-end flex items-center gap-2 shrink-0">
                                    {!item.isUpcoming && pendingRemoveKey !== showKey && (
                                    <button
                                      type="button"
                                      data-testid={`export-memorial-btn-${showKey}`}
                                      onClick={() => setMemorialShowId(showKey)}
                                      className="inline-flex items-center justify-center gap-1 min-h-[36px] rounded-[3px] bg-paper/70 hover:bg-tape-tint px-2.5 py-1 font-mono text-[11px] font-bold text-ink border border-line-soft hover:border-ink/40 transition-colors cursor-pointer touch-stamp"
                                      title={t("ticketBook.exportMemorialCardTitle", "預覽並儲存本場次的紀念票根")}
                                    >
                                      <CameraIcon className="w-3.5 h-3.5 shrink-0" />
                                      <span className="hidden md:inline">{t("ticketBook.exportMemorialCard", "儲存紀念票根")}</span>
                                    </button>
                                    )}

                                    {pendingRemoveKey === showKey ? (
                                      <div className="inline-flex items-center gap-1.5" role="group" aria-label={t("ticketBook.removeConfirmGroup", "確認移出票夾")}>
                                        <button
                                          type="button"
                                          data-testid={`confirm-remove-btn-${showKey}`}
                                          onClick={() => {
                                            remove(showKey);
                                            setPendingRemoveKey(null);
                                          }}
                                          className="inline-flex items-center justify-center min-h-[36px] rounded-[3px] bg-request text-white px-2.5 py-1 font-mono text-[11px] font-bold border border-request cursor-pointer touch-stamp"
                                        >
                                          {t("ticketBook.confirmRemove", "確定移除")}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setPendingRemoveKey(null)}
                                          className="inline-flex items-center justify-center min-h-[36px] rounded-[3px] bg-paper text-ink px-2 py-1 font-mono text-[11px] font-bold border border-line-soft hover:border-ink cursor-pointer"
                                        >
                                          {t("common.cancel", "取消")}
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        data-testid={`remove-btn-${showKey}`}
                                        onClick={() => setPendingRemoveKey(showKey)}
                                        className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-[3px] bg-paper/60 hover:bg-request/10 px-2 py-1 font-mono text-[11px] font-bold text-muted hover:text-request border border-line-soft hover:border-request/30 transition-colors cursor-pointer"
                                        title={t("ticketBook.removeAttended", "移出票夾")}
                                        aria-label={t("ticketBook.removeAttended", "移出票夾")}
                                      >
                                        <span aria-hidden="true">✕</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    );
                  });
                })()}

                {shouldCollapseMobile && filteredShows.length > MOBILE_TIMELINE_INITIAL_COUNT && (
                  <button
                    type="button"
                    data-testid="ticket-book-show-more-btn"
                    onClick={() => setShowAllTimelineOnMobile(true)}
                    className="sm:hidden w-full py-2 px-4 rounded-[3px] border border-ink/40 bg-paper hover:bg-tape-tint font-mono text-[12px] font-bold text-ink transition-colors cursor-pointer touch-stamp"
                  >
                    {t("ticketBook.showMoreShows", "顯示更多場次（還有 {count} 場）", {
                      count: filteredShows.length - MOBILE_TIMELINE_INITIAL_COUNT,
                    })}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Vintage Barcode Footer */}
        <TicketBarcodeFooter
          serial="TICKET BOOK // ATTENDANCE ARCHIVE"
          label={t("ticketBook.title", "我的巡演票夾")}
        />
      </article>

      <ArchiveFooter />

      {/* Career Milestones Summary Card Modal (Issue #37) */}
      <MilestoneCardModal
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        milestones={milestones}
      />

      {/* Live Song Checklist Drawer (Issue #46) */}
      <LiveSongChecklistDrawer
        isOpen={isSongChecklistOpen}
        onClose={() => setIsSongChecklistOpen(false)}
        milestones={milestones}
        currentFilterSongId={selectedSongId}
        onFilterBySong={(songId) => {
          setSelectedSongId(songId);
          setMobileTab("timeline");
          setIsSongChecklistOpen(false);
        }}
      />

      {/* Backup and Cross-Device Transfer Modal (Issue #38 / #42) */}
      <TicketBookTransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        storage={storage}
        knownShowKeys={showById instanceof Map ? Array.from(showById.keys()) : Object.keys(showById || {})}
      />

      {/* Commemorative Setlist Card Preview Modal (In-place export, Issue #43) */}
      {memorialShowId && activeMemorialData?.show && (
        <MemorialCardModal
          isOpen={Boolean(memorialShowId)}
          onClose={() => setMemorialShowId(null)}
          show={activeMemorialData.show}
          unit={activeMemorialData.unit}
          main={activeMemorialData.main}
          enc={activeMemorialData.enc}
          showIndex={activeMemorialData.showIndex}
          totalShows={activeMemorialData.totalShows}
          storage={storage}
          initialImageUrl={initialMemorialImageUrl}
        />
      )}
    </div>
  );
}
