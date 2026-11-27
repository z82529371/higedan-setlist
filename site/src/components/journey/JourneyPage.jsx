import { useState, useMemo } from "react";
import { useI18n } from "../../lib/i18n.jsx";
import {
  allUnits as domainAllUnits,
  getUnitTypeLabel,
  shortUnitTitle,
} from "../../lib/domain.js";
import { buildJourneySequence } from "../../lib/venue-map.js";
import { venueProfilesByCanonical } from "../../lib/locales/venues.js";
import { VenueMapCanvas } from "../VenueMapCanvas.jsx";
import { BrandPageHeader } from "../common/BrandPageHeader.jsx";
import { TicketPerforationDivider } from "../slips/TicketCommon.jsx";
import { SLIP_ARTICLE, SLIP_TAPE } from "../../lib/constants.js";
import { MobileFloatingControls } from "../layout/MobileFloatingControls.jsx";
import { JourneyFilterDrawer } from "./JourneyFilterDrawer.jsx";
import { RouteIcon, SearchIcon } from "../common/ArchivalIcons.jsx";

export function JourneyPage({
  allUnits,
  allVenues = [],
  globalVenueShows,
  onSelectShow,
  onReturnArchive,
  onReturnHome,
  onSelectTickets,
  onSelectRanking,
  onSelectJourney,
  onSelectReleases,
}) {
  const { t } = useI18n();
  const [journeyYear, setJourneyYear] = useState("ALL");
  const [journeyTourId, setJourneyTourId] = useState("ALL");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const unitsList = allUnits && allUnits.length > 0 ? allUnits : domainAllUnits;

  const { allCareerShows, tourOptions, careerYears } = useMemo(() => {
    const shows = [];
    const tours = [];
    const yearsSet = new Set();

    for (const u of unitsList) {
      const uType = getUnitTypeLabel(u);
      const uTitle = shortUnitTitle(u);
      if (u.type === "巡演專場") {
        tours.push({ id: u.id, title: uTitle });
      }
      for (const s of u.shows || []) {
        const yr = (s.date || "").slice(0, 4);
        if (yr && yr !== "9999") yearsSet.add(yr);
        shows.push({
          ...s,
          unitId: u.id,
          unitTitle: uTitle,
          unitType: uType,
        });
      }
    }

    return {
      allCareerShows: shows,
      tourOptions: tours,
      careerYears: Array.from(yearsSet).sort(),
    };
  }, [unitsList]);

  const filteredCareerShows = useMemo(() => {
    return allCareerShows.filter((s) => {
      if (journeyTourId !== "ALL" && s.unitId !== journeyTourId) return false;
      if (journeyYear !== "ALL" && !(s.date || "").startsWith(journeyYear)) return false;
      return true;
    });
  }, [allCareerShows, journeyYear, journeyTourId]);

  const activeJourney = useMemo(
    () => buildJourneySequence(filteredCareerShows, venueProfilesByCanonical, { includeTvBroadcasts: false }),
    [filteredCareerShows]
  );

  const currentJourneyTitle = useMemo(() => {
    return t("venueMap.journeyTitle");
  }, [t]);

  const selectedTourOption =
    journeyTourId !== "ALL"
      ? tourOptions.find((tr) => tr.id === journeyTourId)
      : null;
  const mobileFilterLabel = selectedTourOption
    ? selectedTourOption.title
    : journeyYear !== "ALL"
    ? journeyYear
    : t("venueMap.allToursOption");

  return (
    <div className="mx-auto max-w-[960px] px-4 sm:px-6 pt-8 pb-24 sm:py-8 select-none">
        {/* Main Ticket Receipt Article */}
        <main>
          <article className={SLIP_ARTICLE}>
          {/* Washi Masking Tape Top Pin */}
          <div className={SLIP_TAPE} aria-hidden="true" />

          {/* Streamlined Ticket Header Title Block: compact & elegant */}
          <header className="flex flex-col items-center text-center pb-3 sm:pb-4">
            <BrandPageHeader
              align="center"
              subBrand="TOUR JOURNEY"
              sectionLabel={currentJourneyTitle}
              subtitle={t("landing.features.journeyDesc")}
            />

            {/* Stats Badge & Mobile Inline Filter Trigger */}
            <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center justify-center gap-2">
              <span
                data-testid="journey-stops-badge"
                className="inline-flex items-center gap-1.5 rounded-[3px] border border-ink/30 bg-tape px-2.5 py-0.5 font-mono text-[11px] sm:text-[12px] font-extrabold text-band-ink"
              >
                <RouteIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="tabular-nums">{activeJourney.stops.length} STOPS</span>
              </span>
              <button
                type="button"
                data-testid="journey-mobile-filter-trigger"
                onClick={() => setIsDrawerOpen(true)}
                aria-label={t("mobile.openFilterAria", "開啟篩選抽屜")}
                className="sm:hidden inline-flex items-center gap-1.5 max-w-[210px] rounded-[3px] border border-ink/30 bg-paper px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink hover:bg-tape-tint/50 cursor-pointer touch-stamp transition-colors"
              >
                <SearchIcon className="w-3 h-3 text-muted shrink-0" />
                <span className="truncate">{mobileFilterLabel}</span>
                <span aria-hidden="true" className="shrink-0 opacity-70">▾</span>
              </button>
            </div>
          </header>

          {/* Perforation Divider */}
          <TicketPerforationDivider />

          {/* Desktop-only Interactive Controls & Filters Toolbar */}
          <div
            data-testid="journey-filter-bar"
            className="hidden sm:flex flex-wrap items-center justify-between gap-2 border-b border-line-soft py-2.5"
          >
            <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
              {(journeyYear !== "ALL" || journeyTourId !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setJourneyYear("ALL");
                    setJourneyTourId("ALL");
                  }}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-line-soft bg-paper px-2 py-0.5 font-bold text-ink hover:bg-tape-tint/50 cursor-pointer transition-colors"
                >
                  <span>✕</span>
                  <span>{t("ticketBook.clearFilter", "清除篩選")}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="journey-year-select"
                  className="font-mono text-[11px] font-bold text-muted shrink-0"
                >
                  {t("venueMap.filterByYear")}:
                </label>
                <select
                  id="journey-year-select"
                  data-testid="journey-year-select"
                  value={journeyTourId !== "ALL" ? "ALL" : journeyYear}
                  onChange={(e) => {
                    setJourneyTourId("ALL");
                    setJourneyYear(e.target.value);
                  }}
                  className="rounded-[3px] border border-ink/30 bg-paper px-2.5 py-1 font-mono text-[12px] font-bold text-ink tabular-nums cursor-pointer focus:outline-none focus:ring-1 focus:ring-band"
                >
                  <option value="ALL">{t("venueMap.allToursOption")}</option>
                  {careerYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              {tourOptions.length > 0 && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="journey-tour-select"
                    className="font-mono text-[11px] font-bold text-muted shrink-0"
                  >
                    {t("venueMap.filterByTour")}:
                  </label>
                  <select
                    id="journey-tour-select"
                    data-testid="journey-tour-select"
                    value={journeyTourId}
                    onChange={(e) => {
                      setJourneyTourId(e.target.value);
                      if (e.target.value !== "ALL") setJourneyYear("ALL");
                    }}
                    className="rounded-[3px] border border-ink/30 bg-paper px-2.5 py-1 font-mono text-[12px] font-bold text-ink max-w-[260px] truncate cursor-pointer focus:outline-none focus:ring-1 focus:ring-band"
                  >
                    <option value="ALL">{t("venueMap.allToursOption")}</option>
                    {tourOptions.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Map & Docked Playback Controls */}
          <div className="mt-4 space-y-3" data-testid="career-journey-panel">
            <VenueMapCanvas
              mode="journey"
              allVenues={allVenues}
              globalVenueShows={globalVenueShows}
              journey={activeJourney}
              onSelectShow={onSelectShow}
            />
          </div>
        </article>
      </main>

      {/* Mobile Floating Action Controls */}
      <MobileFloatingControls
        tab="journey"
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onReturnHome={onReturnHome}
        onReturnArchive={onReturnArchive}
        onSelectTickets={onSelectTickets}
        onSelectRanking={onSelectRanking}
        onSelectJourney={onSelectJourney}
        onSelectReleases={onSelectReleases}
      />

      {/* Mobile Journey Filter Drawer */}
      <JourneyFilterDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onApply={({ tourId, year }) => {
          setJourneyTourId(tourId);
          setJourneyYear(year);
        }}
        tourOptions={tourOptions}
        careerYears={careerYears}
        currentTourId={journeyTourId}
        currentYear={journeyYear}
      />
    </div>
  );
}

export default JourneyPage;
