import { Fragment, Suspense, lazy, useMemo, useState } from "react";
import { allUnits, buildIndex } from "./lib/domain.js";
import { ArchiveLayout, ArchiveStatusBar, MobileFloatingControls } from "./components/layout/index.js";
import { useArchiveFilter, useArchiveRoute, useEraTheme } from "./hooks/index.js";
import { resolveRouteEraTheme } from "./lib/tour-theme.js";
import { buildDiscographyIndex } from "./lib/discography.js";
import { getSongCover } from "./lib/song-spotify.js";
import discographyData from "./data/discography.json";
import { I18nProvider } from "./lib/i18n.jsx";
import LandingHero from "./components/LandingHero.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import SoundcheckLoadingSlip from "./components/common/SoundcheckLoadingSlip.jsx";
import UpdateNotificationToast from "./components/common/UpdateNotificationToast.jsx";
import "./style.css";

const TicketBookPage = import.meta.env.SSR
  ? (await import("./components/ticket-book/TicketBookPage.jsx")).TicketBookPage
  : lazy(() => import("./components/ticket-book/TicketBookPage.jsx").then((m) => ({ default: m.TicketBookPage })));
const JourneyPage = import.meta.env.SSR
  ? (await import("./components/journey/JourneyPage.jsx")).JourneyPage
  : lazy(() => import("./components/journey/JourneyPage.jsx").then((m) => ({ default: m.JourneyPage })));
const RankingPage = import.meta.env.SSR
  ? (await import("./components/ranking/RankingPage.jsx")).RankingPage
  : lazy(() => import("./components/ranking/RankingPage.jsx").then((m) => ({ default: m.RankingPage })));
const ReleasesPage = import.meta.env.SSR
  ? (await import("./components/releases/ReleasesPage.jsx")).ReleasesPage
  : lazy(() => import("./components/releases/ReleasesPage.jsx").then((m) => ({ default: m.ReleasesPage })));
const CalendarModal = import.meta.env.SSR
  ? (await import("./components/CalendarModal.jsx")).default
  : lazy(() => import("./components/CalendarModal.jsx"));

function RouteChunkFallback() {
  return <SoundcheckLoadingSlip />;
}

export function AppContent({ probeRoute } = {}) {
  const {
    unitData,
    trackShows,
    globalVenueShows,
    allUsedSongs,
    allSongs,
    allVenues,
    showById,
    unitIdByShowId,
  } = useMemo(() => buildIndex(), []);

  const initialUnitId = allUnits[0]?.id ?? null;
  const initialSongId = allUsedSongs[0]?.id ?? null;
  const initialVenueName = allVenues[0]?.name ?? null;

  // 1. Filter & Pagination state & calculations
  const filterState = useArchiveFilter({
    unitData,
    trackShows,
    globalVenueShows,
    allUsedSongs: allSongs,
    allVenues,
    initialUnitId,
    initialSongId,
    initialVenueName,
  });

  // 2. Routing, selection, deep link & drawer state
  const routeState = useArchiveRoute({
    unitData,
    allUsedSongs,
    allSongs,
    allVenues,
    unitIdByShowId,
    filterState,
  });

  const discographyIndex = useMemo(() => buildDiscographyIndex(discographyData), []);

  // 3. Tour Era & Release Accent theming (ADR-0149, ADR-0150)
  const eraTheme = useMemo(
    () =>
      resolveRouteEraTheme(routeState, {
        unitData,
        unitIdByShowId,
        discographyIndex,
        getSongCoverFn: getSongCover,
      }),
    [
      routeState.viewMode,
      routeState.tab,
      routeState.selUnitId,
      routeState.selShow,
      routeState.selSong,
      routeState.isFilterDrawerOpen,
      routeState.draftState,
      unitData,
      unitIdByShowId,
      discographyIndex,
    ]
  );
  useEraTheme(eraTheme);

  if (probeRoute) {
    probeRoute(routeState);
  }

  const {
    viewMode,
    setViewMode,
    setTab,
    q,
    setQ,
    isCalendarOpen,
    setIsCalendarOpen,
    handleSelectShow,
    handleSelectSong,
    handleSelectVenue,
    handleSelectUnit,
    handleSelectTickets: navigateToTickets,
    handleSelectRanking,
    handleSelectJourney,
    handleSelectReleases,
    handleReturnArchive,
    handleReturnHome,
  } = routeState;

  const [ticketFilter, setTicketFilter] = useState({ songId: null, keyword: "" });
  const handleSelectTickets = (opts = {}) => {
    setTicketFilter({
      songId: opts?.songId || null,
      keyword: opts?.keyword || "",
    });
    navigateToTickets();
  };

  return (
    <Fragment>
      {viewMode !== "archive" && (
        <ArchiveStatusBar
          viewMode={viewMode}
          handleReturnArchive={handleReturnArchive}
          handleReturnHome={handleReturnHome}
          handleSelectTickets={handleSelectTickets}
          handleSelectRanking={handleSelectRanking}
          handleSelectJourney={handleSelectJourney}
          handleSelectReleases={handleSelectReleases}
        />
      )}
      <ErrorBoundary onReturnHome={handleReturnHome} resetKey={viewMode}>
      {viewMode === "landing" ? (
        <LandingHero
          onEnterArchive={() => {
            setViewMode("archive");
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "instant" });
            }
          }}
          onSelectSong={(sId) => {
            setViewMode("archive");
            handleSelectSong(sId);
          }}
          onSelectUnit={(uId, showId) => {
            setViewMode("archive");
            handleSelectUnit(uId, showId);
          }}
          onSelectVenue={(vName) => {
            setViewMode("archive");
            handleSelectVenue(vName);
          }}
          onSelectShow={(shId) => {
            setViewMode("archive");
            handleSelectShow(shId);
          }}
          onOpenCalendar={() => setIsCalendarOpen(true)}
          onSelectTickets={handleSelectTickets}
          onSelectRanking={handleSelectRanking}
          onSelectJourney={handleSelectJourney}
          onSelectReleases={handleSelectReleases}
          onSelectTab={(newTab, options) => {
            setViewMode("archive");
            setTab(newTab);
            if (newTab === "song" && options?.sortMode) filterState.setSongSortMode(options.sortMode);
            if (newTab === "venue" && options?.sortMode) filterState.setVenueSortMode(options.sortMode);
          }}
          totalAllShows={filterState.totalAllShows}
          allUsedSongs={allUsedSongs}
          allSongs={allSongs}
          allVenues={allVenues}
          allUnits={allUnits}
          q={q}
          setQ={setQ}
        />
      ) : viewMode === "tickets" ? (
        <Suspense fallback={<RouteChunkFallback />}>
          <TicketBookPage
            unitData={unitData}
            showById={showById}
            unitIdByShowId={unitIdByShowId}
            allUsedSongs={allUsedSongs}
            onSelectShow={handleSelectShow}
            onReturnArchive={handleReturnArchive}
            onReturnHome={handleReturnHome}
            initialFilterSongId={ticketFilter.songId}
            initialKeyword={ticketFilter.keyword}
          />
        </Suspense>
      ) : viewMode === "journey" ? (
        <Suspense fallback={<RouteChunkFallback />}>
          <JourneyPage
            allUnits={allUnits}
            allVenues={allVenues}
            globalVenueShows={globalVenueShows}
            onSelectShow={handleSelectShow}
            onReturnArchive={handleReturnArchive}
            onReturnHome={handleReturnHome}
            onSelectTickets={handleSelectTickets}
            onSelectRanking={handleSelectRanking}
            onSelectJourney={handleSelectJourney}
            onSelectReleases={handleSelectReleases}
          />
        </Suspense>
      ) : viewMode === "ranking" ? (
        <Suspense fallback={<RouteChunkFallback />}>
          <RankingPage
            allUsedSongs={allUsedSongs}
            allVenues={allVenues}
            trackShows={trackShows}
            showById={showById}
            onSelectSong={(sId) => {
              setViewMode("archive");
              handleSelectSong(sId);
            }}
            onSelectVenue={(vName) => {
              setViewMode("archive");
              handleSelectVenue(vName);
            }}
          />
        </Suspense>
      ) : viewMode === "releases" ? (
        <Suspense fallback={<RouteChunkFallback />}>
          <ReleasesPage />
        </Suspense>
      ) : (
        <ArchiveLayout
          filterState={filterState}
          routeState={routeState}
          unitData={unitData}
          trackShows={trackShows}
          globalVenueShows={globalVenueShows}
          allUsedSongs={allUsedSongs}
          allSongs={allSongs}
          allVenues={allVenues}
          allUnits={allUnits}
          showById={showById}
        />
      )}
      </ErrorBoundary>

      {/* Mobile Floating Menu + Language Controls for Landing & Standalone Special Pages */}
      {viewMode !== "archive" && viewMode !== "journey" && (
        <MobileFloatingControls
          tab={viewMode}
          onReturnHome={handleReturnHome}
          onReturnArchive={handleReturnArchive}
          onSelectTickets={handleSelectTickets}
          onSelectRanking={handleSelectRanking}
          onSelectJourney={handleSelectJourney}
          onSelectReleases={handleSelectReleases}
        />
      )}

      {/* 📅 Global Calendar Modal (ADR-0096) */}
      {isCalendarOpen && (
        <Suspense fallback={null}>
          <CalendarModal
            isOpen={isCalendarOpen}
            onClose={() => setIsCalendarOpen(false)}
            allUnits={allUnits}
            onSelectShow={handleSelectShow}
          />
        </Suspense>
      )}

      {/* 🔔 PWA Interactive Version Update Notification Toast (ADR-0137) */}
      <UpdateNotificationToast />
    </Fragment>
  );
}

export default function App({ initialLocale, probeRoute } = {}) {
  return (
    <I18nProvider initialLocale={initialLocale}>
      <AppContent probeRoute={probeRoute} />
    </I18nProvider>
  );
}
