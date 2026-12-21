import { useState, useMemo } from "react";
import {
  SETLIST_ITEM,
  SLIP_ARTICLE,
  SLIP_TAPE,
} from "../../lib/constants.js";
import {
  getUnitTypeLabel,
  computeTourStatistics,
  showDate,
  formatShowTime,
  shortUnitTitle,
  isUpcomingShow,
  isOngoingTour,
} from "../../lib/domain.js";
import { SpoilerGuardCard, UpcomingNoticeCard } from "./SpoilerGuardCard.jsx";
import { routeHash } from "../../lib/track.js";
import { localeHref } from "../../lib/routes.js";
import {
  TicketPerforationDivider,
  TicketBarcodeFooter,
} from "./TicketCommon.jsx";
import { useI18n } from "../../lib/i18n.jsx";
import { useTicketBook, toggleAttendance } from "../../lib/ticket-book.js";
import { TourJourneyMapPanel } from "./TourJourneyMapPanel.jsx";
import { SongMediaStage } from "./SongMediaStage.jsx";
import { TourTrackItem, TourSurpriseTrackItem } from "./TourTrackItem.jsx";
import { extractConcertMedia } from "../../lib/song-media.js";
import { CalendarIcon, ScrollIcon, RouteIcon, TicketIcon, CheckIcon } from "../common/ArchivalIcons.jsx";

function formatShowBadgeLabel(show, t) {
  if (!show) return "";
  const dateStr = show.date ? show.date.slice(5).replace("-", "/") : "";
  const locCity = show.city ? (t ? t("cities." + show.city, show.city) : show.city) : "";
  const place = locCity || show.venue || "";
  return place && dateStr ? `${place} ${dateStr}` : place || dateStr || show.id || "";
}

export function TourSlip({
  tourUnitData,
  ud,
  tourData,
  onSelectSong,
  onSelectShow,
  onOpenTickets,
  initialItineraryExpanded = false,
  initialItineraryView = "list",
  storage,
}) {
  const { t, locale, localizeVenue } = useI18n();
  const { payload: ticketPayload } = useTicketBook({ storage });
  const attendedMap = ticketPayload?.attendedShows || {};
  const targetData = tourUnitData || ud || tourData;

  const statsResult = useMemo(() => {
    return computeTourStatistics(targetData);
  }, [targetData]);

  const [expandedTourId, setExpandedTourId] = useState(
    initialItineraryExpanded ? (statsResult?.tour?.id ?? null) : null
  );

  const [itineraryView, setItineraryView] = useState(initialItineraryView);
  const [activeSectionByTour, setActiveSectionByTour] = useState(() => ({}));

  const [isEncoreCollapsed, setIsEncoreCollapsed] = useState(false);
  const [isRotatingCollapsed, setIsRotatingCollapsed] = useState(false);
  const [isSurpriseCollapsed, setIsSurpriseCollapsed] = useState(false);
  const [isInterludesCollapsed, setIsInterludesCollapsed] = useState(false);
  const [revealedTourIds, setRevealedTourIds] = useState(() => ({}));

  if (!statsResult || !statsResult.tour) return null;

  const {
    tour,
    totalShows,
    consensusTracks,
    nonTemplateRotatingTracks = [],
    surpriseTracks,
    interludes,
    itinerary = [],
    stats,
  } = statsResult;

  const digestMedia = useMemo(() => {
    return extractConcertMedia(targetData || tour);
  }, [targetData, tour]);
  const hasDigest = !!digestMedia;

  const isItineraryExpanded = expandedTourId === tour.id;
  const ITINERARY_COLLAPSE_THRESHOLD = 10;
  const isLongTour = itinerary.length > ITINERARY_COLLAPSE_THRESHOLD;
  const displayedItinerary =
    !isLongTour || isItineraryExpanded
      ? itinerary
      : itinerary.slice(0, ITINERARY_COLLAPSE_THRESHOLD);

  const mainTracks = consensusTracks.filter((t) => !t.encore);
  const encTracks = consensusTracks.filter((t) => t.encore);

  const isOngoing = isOngoingTour(tour);
  const hasAnySetlist =
    consensusTracks.length > 0 ||
    nonTemplateRotatingTracks.length > 0 ||
    (surpriseTracks && surpriseTracks.length > 0);
  const defaultSection = !hasAnySetlist && isOngoing && itinerary.length > 0 ? "itinerary" : "setlist";
  const activeSection = activeSectionByTour[tour.id] ?? defaultSection;
  const setActiveSection = (sec) =>
    setActiveSectionByTour((prev) => ({ ...prev, [tour.id]: sec }));
  const spoilerActive = isOngoing && hasAnySetlist;
  const isSpoilerRevealed = Boolean(revealedTourIds[tour.id]);
  const toggleSpoilerReveal = () =>
    setRevealedTourIds((prev) => ({ ...prev, [tour.id]: !prev[tour.id] }));

  const rawTourShows =
    targetData?.shows ||
    targetData?.unit?.shows ||
    tourUnitData?.shows ||
    ud?.shows ||
    tourData?.shows ||
    tour?.shows ||
    [];

  const formatSerial = () =>
    `SN: TOUR-${(stats.dateStart || "").replace(/-/g, "") || "2024"}-${(tour.id || "TOUR").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase() || "MASTER"}`;

  const renderTrackItem = (track, cue) => (
    <TourTrackItem
      key={track.order || track.songId || track.title}
      track={track}
      cue={cue}
      totalShows={totalShows}
      locale={locale}
      t={t}
      onSelectSong={onSelectSong}
    />
  );

  const renderSurpriseTrackItem = (track) => (
    <TourSurpriseTrackItem
      key={track.songId || track.title}
      track={track}
      totalShows={totalShows}
      locale={locale}
      t={t}
      onSelectSong={onSelectSong}
      onSelectShow={onSelectShow}
      localizeVenue={localizeVenue}
      formatShowBadgeLabel={formatShowBadgeLabel}
    />
  );

  return (
    <article
      className={`${SLIP_ARTICLE} max-w-[960px] mx-auto`}
      aria-label={t("tourExtra.ariaTourOverview", "巡演總覽")}
    >
      <span aria-hidden="true" className={SLIP_TAPE} />

      {/* Header Container */}
      <div className="relative rounded-t-[2px] bg-black/[0.025] dark:bg-white/[0.025] -mx-[26px] max-sm:-mx-4 -mt-[46px] max-sm:-mt-[42px] px-[26px] max-sm:px-4 pt-[46px] max-sm:pt-[42px] pb-3">
        {/* Monogram Stage Run Sheet Subtitle */}
        <div className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.22em] font-extrabold uppercase text-muted/70 pb-1.5 flex flex-wrap items-center justify-between gap-1">
          <span className="truncate">{t("slips.tourConsensusMasterSheet", "OFFICIAL HIGEDAN DISM // TOUR CONSENSUS MASTER SHEET")}</span>
          <span className="text-band font-bold shrink-0">{t("slips.allAccessTourOverview", "ALL ACCESS TOUR OVERVIEW")}</span>
        </div>

        {/* Level 1: Artist branding & Category badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[12px] font-bold tracking-[0.2em] text-muted">
            <span className="inline-block h-2 w-2 rounded-full border border-ink bg-tape" aria-hidden="true" />
            Official 髭男 dism
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {tour.officialUrl && (
              <a
                href={tour.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="official-tour-site-link"
                className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-card hover:bg-band hover:text-band-ink hover:border-ink px-2 py-0.5 font-mono text-xs font-bold text-ink no-underline transition-colors touch-stamp"
              >
                <span>{t("slips.officialTourSite", "官方特設頁")}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <span className="inline-flex items-center rounded-[3px] border border-ink/30 bg-band/15 px-2 py-0.5 font-mono text-xs font-bold text-ink">
              {t(`categories.${getUnitTypeLabel(tour)}`, getUnitTypeLabel(tour))}
            </span>
          </div>
        </div>

        {/* Level 2: Tour Full Headline */}
        <h2 className="mt-2 mb-2.5 font-display text-[19px] sm:text-[21px] font-black leading-tight text-ink tracking-tight text-pretty">
          {tour.title}
        </h2>

        {/* Level 3: Tour Metadata Stub Box */}
        <div className="border-y border-line-soft py-2 my-1.5">
          {/* Date range & Scale */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 font-mono text-[12px] text-muted">
            <div className="flex items-center gap-1.5 font-bold text-ink">
              <CalendarIcon className="w-3.5 h-3.5 shrink-0 text-muted" />
              <span>
                {stats.dateStart} ～ {stats.dateEnd}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 font-bold text-ink tabular-nums">
              <span className="inline-flex items-center gap-1 rounded bg-tape-tint/70 px-2 py-0.5 text-[11px] sm:text-xs text-ink border border-ink/30">
                {t("slips.totalShows", `全 ${totalShows} 場次`).replace("{count}", totalShows)}
              </span>
              {(() => {
                const attendedInTourCount = rawTourShows.filter((s) => Boolean(attendedMap[s.id])).length;
                if (attendedInTourCount <= 0) return null;
                return onOpenTickets ? (
                  <button
                    type="button"
                    data-testid="tour-personal-attended-badge"
                    onClick={() => onOpenTickets({ keyword: shortUnitTitle(tour) })}
                    className="inline-flex items-center gap-1 rounded-[3px] bg-tape hover:bg-tape-tint px-2 py-0.5 text-[11px] sm:text-xs text-band-ink border border-ink/30 cursor-pointer transition-colors touch-stamp"
                    title={t("ticketBook.title", "我的巡演票夾")}
                  >
                    <TicketIcon className="w-3 h-3 shrink-0" />
                    <span>
                      {t("slips.tour.myAttendedRatio", "已參加 {attended} / {total} 場", {
                        attended: attendedInTourCount,
                        total: totalShows,
                      })}
                    </span>
                    <span aria-hidden="true" className="text-[9px] opacity-80">↗</span>
                  </button>
                ) : (
                  <span
                    data-testid="tour-personal-attended-badge"
                    className="inline-flex items-center gap-1 rounded-[3px] bg-tape px-2 py-0.5 text-[11px] sm:text-xs text-band-ink border border-ink/30"
                  >
                    <TicketIcon className="w-3 h-3 shrink-0" />
                    <span>
                      {t("slips.tour.myAttendedRatio", "已參加 {attended} / {total} 場", {
                        attended: attendedInTourCount,
                        total: totalShows,
                      })}
                    </span>
                  </span>
                );
              })()}
              {stats.prefecturesCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-paper px-1.5 sm:px-2 py-0.5 text-[11px] sm:text-xs text-muted border border-line-soft">
                  {t(
                    "slips.tour.prefecturesCities",
                    `${stats.prefecturesCount} 都道府縣 · ${stats.citiesCount} 城市`,
                    {
                      prefecturesCount: stats.prefecturesCount,
                      citiesCount: stats.citiesCount,
                    }
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tour Digest Stage (Pre-collapsed single-line bar for flagship tours, ADR-0136) */}
        {hasDigest && (
          <SongMediaStage
            mediaOverride={digestMedia}
            titleOverride={t("tourExtra.watchDigest", "巡演精華")}
            defaultCollapsed={true}
          />
        )}
      </div>

      {/* Ticket Perforation Divider */}
      <TicketPerforationDivider />

      {/* Section Switcher: Setlist vs Itinerary */}
      {itinerary && itinerary.length > 0 && (
        <div
          role="tablist"
          aria-label={t("slips.tour.sectionNav", "巡演區塊切換")}
          data-testid="tour-section-tabs"
          className="mb-3.5 grid grid-cols-2 rounded-[4px] border-[1.5px] border-ink bg-paper p-0.5 gap-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "setlist"}
            data-testid="tour-tab-setlist"
            onClick={() => setActiveSection("setlist")}
            className={`flex items-center justify-center gap-1.5 rounded-[3px] px-3 py-1.5 font-mono text-[12px] font-bold transition-colors cursor-pointer ${
              activeSection === "setlist"
                ? "bg-ink text-paper shadow-2xs"
                : "text-ink/75 hover:text-ink hover:bg-tape-tint/50"
            }`}
          >
            <span aria-hidden="true">🎵</span>
            <span>{t("slips.tour.tabSetlist", "巡演歌單")}</span>
            <span className="opacity-80 tabular-nums">({stats.uniqueSongsCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "itinerary"}
            data-testid="tour-tab-itinerary"
            onClick={() => setActiveSection("itinerary")}
            className={`flex items-center justify-center gap-1.5 rounded-[3px] px-3 py-1.5 font-mono text-[12px] font-bold transition-colors cursor-pointer ${
              activeSection === "itinerary"
                ? "bg-ink text-paper shadow-2xs"
                : "text-ink/75 hover:text-ink hover:bg-tape-tint/50"
            }`}
          >
            <span aria-hidden="true">🗓️</span>
            <span>{t("slips.tour.tabItinerary", "巡演日程")}</span>
            <span className="opacity-80 tabular-nums">({itinerary.length})</span>
          </button>
        </div>
      )}

      {/* Setlist Panel (Consensus + Encore + Rotating + Surprise + Interludes) */}
      <div
        role="tabpanel"
        data-testid="tour-panel-setlist"
        className={activeSection === "setlist" || !itinerary || itinerary.length === 0 ? "block" : "hidden"}
      >

      {/* Consensus Template Setlist */}
      {!hasAnySetlist ? (
        isOngoing ? (
          <UpcomingNoticeCard scope="tour" t={t} />
        ) : (
          <div
            id="consensus-template-section"
            className="my-8 rounded-[3px] border border-dashed border-line bg-paper px-6 py-8 text-center"
          >
            <p className="m-0 text-[16px] font-bold text-ink">◆ {t("tourExtra.emptyTitle", "歌單情報未明")}</p>
            <p className="m-0 mt-2 text-[13px] text-muted">
              {t("tourExtra.emptyDesc", "此巡演目前尚無定番歌單紀錄")}
            </p>
          </div>
        )
      ) : spoilerActive && !isSpoilerRevealed ? (
        <SpoilerGuardCard
          scope="tour"
          revealed={false}
          onToggle={toggleSpoilerReveal}
          t={t}
        />
      ) : (
        <>
          {spoilerActive && isSpoilerRevealed && (
            <SpoilerGuardCard
              scope="tour"
              revealed={true}
              onToggle={toggleSpoilerReveal}
              t={t}
            />
          )}
          {consensusTracks.length > 0 && (
          <div id="consensus-template-section" className="space-y-5 sm:space-y-6">
          {/* Main Setlist */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-muted pb-2 mb-1.5 border-b border-line-soft">
              <span className="flex items-center gap-1.5 text-ink font-extrabold">
                <span className="text-band">◆</span> {t("slips.consensusTemplate", "CONSENSUS TEMPLATE // 巡演定番歌單")}
              </span>
              <span className="tabular-nums text-xs font-mono shrink-0">{mainTracks.length} SONGS</span>
            </div>
            <ol className="m-0 list-none p-0 divide-y divide-line-soft/60">
              {mainTracks.map((t, idx) => renderTrackItem(t, `M${idx + 1}`))}
            </ol>
          </div>

          {/* Encore Setlist */}
          {encTracks.length > 0 && (
            <div className="rounded-[3px] px-2.5 py-3 sm:p-4 border border-line-soft bg-paper/50 space-y-2.5">
              <button
                type="button"
                onClick={() => setIsEncoreCollapsed((prev) => !prev)}
                className="w-full flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-extrabold uppercase tracking-wider text-band pb-2 border-b border-line-soft/70 cursor-pointer select-none text-left touch-stamp rounded-sm"
                aria-expanded={!isEncoreCollapsed}
              >
                <span className="flex items-center gap-1.5">
                  <span>◆</span> {t("slips.encoreTemplate", "ENCORE // 安可定番歌單")}
                </span>
                <span className="flex items-center gap-1.5 tabular-nums text-xs text-muted font-mono shrink-0">
                  <span>{encTracks.length} SONGS</span>
                  <span>{isEncoreCollapsed ? "▸" : "▾"}</span>
                </span>
              </button>
              {!isEncoreCollapsed && (
                <ol className="m-0 list-none p-0 divide-y divide-line-soft/40">
                  {encTracks.map((t, idx) => renderTrackItem(t, `EN${idx + 1}`))}
                </ol>
              )}
            </div>
          )}
        </div>
          )}

      {/* Rotating Tracks Section (Non-Template A/B Alternate Songs) */}
      {nonTemplateRotatingTracks && nonTemplateRotatingTracks.length > 0 && (
        <div
          id="rotating-tracks-section"
          className="rounded-[3px] px-2.5 py-3 sm:p-4 border border-line-soft bg-paper/50 space-y-2.5 mt-5 sm:mt-6"
        >
          <button
            type="button"
            onClick={() => setIsRotatingCollapsed((prev) => !prev)}
            className="w-full flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-muted pb-2 mb-1 border-b border-line-soft cursor-pointer select-none text-left touch-stamp rounded-sm"
            aria-expanded={!isRotatingCollapsed}
          >
            <span className="flex items-center gap-1.5 text-ink font-extrabold">
              <span className="text-amber-600 dark:text-amber-400">▲</span> {t("slips.rotatingTracks", "ROTATING TRACKS // 雙日輪替曲目")}
            </span>
            <span className="flex items-center gap-1.5 tabular-nums text-xs text-muted font-mono shrink-0">
              <span>{nonTemplateRotatingTracks.length} SONGS (30-70%)</span>
              <span>{isRotatingCollapsed ? "▸" : "▾"}</span>
            </span>
          </button>

          {!isRotatingCollapsed && (
            <>
              <p className="text-[12px] text-muted m-0 leading-relaxed">
                {t("tourExtra.rotatingDesc", "巡演期間於不同場次（如 Day 2）常態切換登場之雙日輪替曲目：")}
              </p>

              <ol className="m-0 list-none p-0 divide-y divide-line-soft/50">
                {nonTemplateRotatingTracks.map((track) => renderTrackItem(track, "▲"))}
              </ol>
            </>
          )}
        </div>
      )}

      {/* Surprise Inserts Section */}
      {surpriseTracks && surpriseTracks.length > 0 && (
        <div
          id="surprise-inserts-section"
          className="rounded-[3px] px-2.5 py-3 sm:p-4 border border-line-soft bg-paper/60 space-y-2.5 mt-5 sm:mt-6"
        >
          <button
            type="button"
            onClick={() => setIsSurpriseCollapsed((prev) => !prev)}
            className="w-full flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-muted pb-2 mb-1 border-b border-line-soft cursor-pointer select-none text-left touch-stamp rounded-sm"
            aria-expanded={!isSurpriseCollapsed}
          >
            <span className="flex items-center gap-1.5 text-ink font-extrabold">
              <span className="text-band">◆</span> {t("slips.specialInserts", "SPECIAL INSERTS // 巡演場次限定曲")}
            </span>
            <span className="flex items-center gap-1.5 tabular-nums text-xs text-muted font-mono shrink-0">
              <span>{surpriseTracks.length} SONGS</span>
              <span>{isSurpriseCollapsed ? "▸" : "▾"}</span>
            </span>
          </button>

          {!isSurpriseCollapsed && (
            <>
              <p className="text-[12px] text-muted m-0 leading-relaxed">
                {t(
                  "slips.tour.specialTracksDesc",
                  "未收錄於巡演定番歌單但於特定場次驚喜登場之限定曲目："
                )}
              </p>

              <ol className="m-0 list-none p-0 divide-y divide-line-soft/50">
                {surpriseTracks.map((track) => renderSurpriseTrackItem(track))}
              </ol>
            </>
          )}
        </div>
      )}

      {/* Special Interludes Section */}
      {interludes && interludes.length > 0 && (
        <div className="rounded-[3px] px-2.5 py-3 sm:p-4 border border-line-soft bg-paper/40 space-y-2.5 mt-5 sm:mt-6">
          <button
            type="button"
            onClick={() => setIsInterludesCollapsed((prev) => !prev)}
            className="w-full flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-extrabold uppercase tracking-wider text-muted pb-2 border-b border-line-soft cursor-pointer select-none text-left touch-stamp rounded-sm"
            aria-expanded={!isInterludesCollapsed}
          >
            <span className="flex items-center gap-1.5 text-ink font-bold">
              <span className="font-mono text-line">—</span>
              <span>{t("slips.interludes", "INTERLUDES // 特別彈唱與過場（不計入正式曲目）")}</span>
            </span>
            <span className="flex items-center gap-1.5 tabular-nums text-xs text-muted font-mono shrink-0">
              <span>{interludes.length} EVENTS</span>
              <span>{isInterludesCollapsed ? "▸" : "▾"}</span>
            </span>
          </button>

          {!isInterludesCollapsed && (
            <ol className="m-0 list-none p-0 divide-y divide-line-soft/40">
              {interludes.map((it, idx) => (
                <li
                  key={`${it.showId}-${idx}`}
                  className={`${SETLIST_ITEM} flex-wrap items-baseline sm:items-center justify-between gap-x-2 gap-y-1.5 py-2.5 px-1.5 sm:px-2.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] text-[13px] text-muted`}
                >
                  <div className="flex min-w-0 items-baseline gap-1.5 sm:gap-2.5 flex-1">
                    <span className="min-w-[28px] sm:min-w-[36px] text-right text-line select-none font-mono text-[12px] tabular-nums shrink-0">—</span>
                    <span className="font-medium text-ink">
                      {it.item.note || it.item.title || t("tourExtra.interludeFallback", "特別過場")}
                    </span>
                  </div>
                  <div className="shrink-0 ml-auto">
                    <a
                      href={localeHref(routeHash.show(it.showId), locale)}
                      onClick={(e) => {
                        if (onSelectShow) {
                          e.preventDefault();
                          onSelectShow(it.showId);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono border border-line-soft bg-paper hover:border-ink hover:text-ink text-muted transition-colors touch-stamp"
                      title={`${it.show?.date || ""} ${localizeVenue(it.show?.venue) || ""}`}
                    >
                      <span>🎫</span>
                      <span>{it.show ? formatShowBadgeLabel(it.show) : it.showId}</span>
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      </>
      )}

      </div>

      {/* Chronological Tour Itinerary Timeline */}
      {itinerary && itinerary.length > 0 && (
        <div
          role="tabpanel"
          data-testid="tour-panel-itinerary"
          className={activeSection === "itinerary" ? "block" : "hidden"}
        >
        <div
          id="tour-itinerary-section"
          className="rounded-[3px] px-2.5 py-3 sm:p-4 border border-line-soft bg-paper/40 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-muted pb-2 border-b border-line-soft">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex items-center gap-1.5 text-ink font-extrabold">
                <span className="text-band">◆</span> {t("slips.tourItinerary", "TOUR ITINERARY // 全國巡演日程足跡")}
              </span>
              <span className="tabular-nums text-[11px] text-muted font-mono shrink-0">
                {itinerary.length} STOPS
              </span>
            </div>
            <div className="inline-flex rounded-[3px] border border-ink/30 p-0.5 bg-paper gap-0.5 shrink-0">
              <button
                type="button"
                data-testid="tour-view-toggle-list"
                onClick={() => setItineraryView("list")}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                  itineraryView === "list"
                    ? "bg-tape-tint text-ink border border-ink/40"
                    : "text-muted hover:text-ink hover:bg-tape-tint/30 border border-transparent"
                }`}
                aria-pressed={itineraryView === "list"}
              >
                <ScrollIcon className="w-3 h-3 shrink-0" />
                <span>{t("slips.tour.viewList", "時序日程表")}</span>
              </button>
              <button
                type="button"
                data-testid="tour-view-toggle-map"
                onClick={() => setItineraryView("map")}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] font-mono text-[11px] font-bold cursor-pointer transition-colors ${
                  itineraryView === "map"
                    ? "bg-tape-tint text-ink border border-ink/40"
                    : "text-muted hover:text-ink hover:bg-tape-tint/30 border border-transparent"
                }`}
                aria-pressed={itineraryView === "map"}
              >
                <RouteIcon className="w-3 h-3 shrink-0" />
                <span>{t("slips.tour.viewMap", "巡演路線圖")}</span>
              </button>
            </div>
          </div>

          {itineraryView === "map" ? (
            <TourJourneyMapPanel
              rawShows={rawTourShows}
              onSelectShow={onSelectShow}
              localizeVenue={localizeVenue}
              t={t}
            />
          ) : (
            <>
          <ol className="m-0 list-none p-0 divide-y divide-line-soft/70 rounded-[3px] border border-line-soft bg-card overflow-hidden">
            {displayedItinerary.map((stop) => {
              const isAttended = Boolean(attendedMap[stop.id]);
              const showTimeLabel = formatShowTime(stop, locale) || stop.time;
              return (
              <li
                key={stop.id}
                className={`group flex items-center justify-between gap-2 sm:gap-3 px-2.5 py-2.5 sm:px-3.5 transition-colors ${
                  isAttended
                    ? "bg-tape-tint/25 hover:bg-tape-tint/40"
                    : "hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                }`}
              >
                <a
                  href={localeHref(routeHash.show(stop.id), locale)}
                  onClick={(e) => {
                    if (onSelectShow) {
                      e.preventDefault();
                      onSelectShow(stop.id);
                    }
                  }}
                  className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0 no-underline text-inherit cursor-pointer"
                  title={t("tourExtra.viewShowTicket", "查看 {date} {venue} 單場演出票根", { date: stop.date, venue: localizeVenue(stop.venue) })}
                >
                  <span className={`shrink-0 pt-0.5 font-mono text-[11px] font-bold w-6 sm:w-7 text-right tabular-nums ${
                    stop.isFirst || stop.isFinal ? "text-band" : "text-muted"
                  }`}>
                    #{String(stop.index).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] sm:text-[12px]">
                      <span className="font-bold text-ink group-hover:text-pool transition-colors tabular-nums">
                        {showDate(stop, locale)}
                      </span>
                      {stop.city && (
                        <span className="text-muted text-[11px]">
                          [{t("cities." + stop.city, stop.city)}]
                        </span>
                      )}
                      {showTimeLabel && (
                        <>
                          <span className="text-muted/50 select-none">·</span>
                          <span className="text-muted tabular-nums">
                            {showTimeLabel}
                          </span>
                        </>
                      )}
                      {stop.isFirst && (
                        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold bg-tape-tint text-ink border border-ink/30 leading-none">
                          {t("slips.tourOpener", "初日")}
                        </span>
                      )}
                      {stop.isFinal && (
                        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold bg-band/15 text-ink border border-band/50 leading-none">
                          {t("slips.tourFinale", "千秋樂")}
                        </span>
                      )}
                      {stop.totalSongs === 0 && isUpcomingShow(stop, undefined, tour) && (
                        <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold bg-paper text-muted border border-line-soft leading-none">
                          {t("showExtra.upcomingBadge", "尚未演出")}
                        </span>
                      )}
                    </div>

                    <div className="text-[14px] sm:text-[15px] font-medium text-ink break-words leading-snug group-hover:text-pool group-hover:underline transition-colors">
                      {localizeVenue(stop.venue)}
                    </div>

                    {stop.totalSongs > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 font-mono text-[11px]">
                        {stop.isStandard ? (
                          <span className="inline-flex items-center gap-1 text-muted">
                            <span>{t("slips.standardSet", "定番歌單場")}</span>
                            <span className="text-muted/50 select-none">·</span>
                            <span className="tabular-nums">{t("slips.totalSongs", `全 ${stop.totalSongs} 首`).replace("{count}", stop.totalSongs)}</span>
                          </span>
                        ) : stop.isRotating ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                            <span className="text-[9px] select-none">▲</span>
                            <span>{t("slips.rotatingSet", "輪替歌單場")}</span>
                            <span className="text-muted/50 select-none">·</span>
                            <span className="text-muted font-normal tabular-nums">{t("slips.totalSongs", `全 ${stop.totalSongs} 首`).replace("{count}", stop.totalSongs)}</span>
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {stop.hasRotatingInserts && (
                              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                                <span className="text-[9px] select-none">▲</span>
                                <span>{t("slips.rotatingSet", "輪替歌單場")}</span>
                                <span className="text-muted/50 select-none">·</span>
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-ink font-semibold">
                              <span className="text-band select-none">◆</span>
                              <span>{t("slips.specialBadge", "限定：")}</span>
                            </span>
                            {stop.surpriseHighlights.map((h, hIdx) => (
                              <span
                                key={`${stop.id}-${h.songId || h.title}-${hIdx}`}
                                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 bg-paper text-ink font-bold border border-line-soft"
                              >
                                <span>{h.title}</span>
                                <span className="text-muted font-normal">
                                  ({h.cue}{h.tagLabel ? ` ${h.tagLabel}` : ""})
                                </span>
                              </span>
                            ))}
                            <span className="text-muted/50 select-none">·</span>
                            <span className="text-muted tabular-nums">{t("slips.totalSongs", `全 ${stop.totalSongs} 首`).replace("{count}", stop.totalSongs)}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </a>

                <div className="shrink-0 flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid={`tour-stop-attend-btn-${stop.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAttendance(stop.id, { date: stop.date }, storage);
                    }}
                    className={`inline-flex items-center gap-1 rounded-[3px] px-2 py-1 text-[11px] font-mono font-bold transition-colors cursor-pointer touch-stamp select-none border ${
                      isAttended
                        ? "bg-tape text-band-ink border-ink shadow-2xs hover:brightness-95"
                        : "bg-paper text-ink border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                    }`}
                    title={
                      isAttended
                        ? t("ticketBook.attendedTitle", "已記錄參加，點擊可取消打卡")
                        : t("ticketBook.checkinTitle", "記錄我參加過這場演出（登錄至巡演票夾）")
                    }
                    aria-label={
                      isAttended
                        ? t("ticketBook.attendedTitle", "已記錄參加，點擊可取消打卡")
                        : t("ticketBook.checkinTitle", "記錄我參加過這場演出（登錄至巡演票夾）")
                    }
                  >
                    {isAttended ? (
                      <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <TicketIcon className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="hidden sm:inline">
                      {isAttended
                        ? t("ticketBook.attended", "已參加")
                        : t("ticketBook.markAttended", "我參加過")}
                    </span>
                  </button>
                  <a
                    href={localeHref(routeHash.show(stop.id), locale)}
                    onClick={(e) => {
                      if (onSelectShow) {
                        e.preventDefault();
                        onSelectShow(stop.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-[3px] px-2 py-1 text-[11px] font-mono font-bold border border-line-soft bg-paper group-hover:border-ink group-hover:text-ink text-muted transition-colors cursor-pointer touch-stamp no-underline"
                    title={t("tourExtra.viewShowTicket", "查看 {date} {venue} 單場演出票根", { date: stop.date, venue: localizeVenue(stop.venue) })}
                    aria-label={t("slips.viewTicket", "查看票根")}
                  >
                    <span className="hidden sm:inline">{t("slips.viewTicket", "查看票根")}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </li>
              );
            })}
          </ol>

          {isLongTour && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setExpandedTourId(isItineraryExpanded ? null : tour.id)
                }
                className="inline-flex items-center justify-center gap-2 rounded-[3px] px-4 py-2 text-xs font-mono font-bold border border-line bg-paper hover:bg-black/[0.04] dark:hover:bg-white/[0.04] text-ink transition-colors cursor-pointer w-full sm:w-auto touch-stamp"
                aria-expanded={isItineraryExpanded}
              >
                <span>
                  {isItineraryExpanded
                    ? t("tourExtra.itineraryCollapse", "▲ 收合巡演日程（僅顯示前 10 場）")
                    : t("tourExtra.itineraryExpand", "▼ 展開全部日程（全 {total} 場 · 尚有 {rest} 場）", { total: itinerary.length, rest: itinerary.length - 10 })}
                </span>
              </button>
            </div>
          )}
            </>
          )}
        </div>
        </div>
      )}

      {/* Soundboard Barcode Footer */}
      <TicketBarcodeFooter
        serial={formatSerial()}
        label="OFFICIAL HIGEDAN DISM // TOUR CONSENSUS MASTER SHEET"
      />
    </article>
  );
}
