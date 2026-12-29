import { useState, useMemo, useEffect, useRef } from "react";
import {
  OVERSEAS_COUNTRIES,
  OVERSEAS_TARGET_KEY,
  projectPointToLayout,
  buildPrefectureMapStats,
  computeSpiderfyOffsets,
  JAPAN_8_REGIONS,
  getRegionIdForPrefecture,
} from "../../lib/venue-map.js";
import { getZoomViewBox, getZoomScaleFactor } from "../../lib/japan-map-paths.js";
import { venueProfiles } from "../../lib/locales/venues.js";
import { useI18n } from "../../lib/i18n.jsx";
import { RegionalPrefecturePicker } from "./RegionalPrefecturePicker.jsx";
import { MapBaseSvg, MapFullscreenModal, useMapViewport, handleKeyActivate } from "./MapBaseSvg.jsx";

function CityFilterPills({ focusedCities, activeCity, setActiveCity, compact = false }) {
  const { t } = useI18n();
  if (focusedCities.length <= 1) return null;

  const pad = compact ? "px-2.5 py-0.5" : "px-3 py-1";
  return (
    <div
      className={compact ? "flex flex-wrap gap-1.5 pb-2 border-b border-line-soft shrink-0" : "flex flex-wrap gap-1.5 py-1 shrink-0"}
      data-testid={compact ? undefined : "map-city-pills"}
    >
      <button
        type="button"
        onClick={() => setActiveCity(null)}
        className={`rounded-[3px] ${pad} font-mono text-[11px] font-bold cursor-pointer transition-colors ${
          !activeCity
            ? "bg-band text-band-ink border border-ink/40 shadow-2xs"
            : "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50"
        }`}
      >
        {t("venueMap.filterAllCities")}
      </button>
      {focusedCities.map((c) => {
        const isCurCity = activeCity === c.city;
        return (
          <button
            key={c.hubId}
            type="button"
            onClick={() => setActiveCity(isCurCity ? null : c.city)}
            className={`rounded-[3px] ${pad} font-mono text-[11px] font-bold cursor-pointer transition-colors ${
              isCurCity
                ? "bg-band text-band-ink border border-ink/40 shadow-2xs"
                : "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50"
            }`}
          >
            <span>{t(`cities.${c.city}`, c.city)}</span>
            <span className="ml-1 opacity-75 tabular-nums">({c.venueCount})</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Interactive 47-prefecture + overseas venue explorer map (ADR-0124, ADR-0141).
 */
export function VenueExplorerMap({
  layout = "auto",
  allVenues = [],
  globalVenueShows = null,
  selectedPrefecture = null,
  onSelectPrefecture,
  selectedCity = null,
  onSelectCity,
  selectedVenue = null,
  onSelectVenue,
  hideControls = false,
  compact = false,
  detectedPrefecture = null,
}) {
  const { t, localizeVenue } = useI18n();
  const [hoveredVenue, setHoveredVenue] = useState(null);
  const [hoveredPref, setHoveredPref] = useState(null);
  const [activeRegion, setActiveRegion] = useState("kanto");
  const [localCity, setLocalCity] = useState(null);
  const containerRef = useRef(null);
  const prevPrefRef = useRef(selectedPrefecture);
  const cardRefs = useRef(new Map());

  const viewport = useMapViewport({ layout, selectedPrefecture, onSelectPrefecture });
  const {
    activeLayout,
    isPortrait,
    getZoneTransform,
    isFullscreen,
    setIsFullscreen,
    modalZoom,
    setModalZoom,
    modalPan,
    setModalPan,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = viewport;

  useEffect(() => {
    if (detectedPrefecture) {
      const regId = getRegionIdForPrefecture(detectedPrefecture);
      if (regId) setActiveRegion(regId);
    }
  }, [detectedPrefecture]);

  useEffect(() => {
    if (hoveredVenue && cardRefs.current.has(hoveredVenue)) {
      cardRefs.current.get(hoveredVenue)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [hoveredVenue]);

  useEffect(() => {
    if (selectedPrefecture && !prevPrefRef.current && typeof window !== "undefined") {
      if (window.innerWidth < 768 && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.top < 30 || rect.top > 160) {
          containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }
    prevPrefRef.current = selectedPrefecture;
  }, [selectedPrefecture]);

  const activeCity = selectedCity !== undefined ? selectedCity : localCity;
  const setActiveCity = (c) => {
    setLocalCity(c);
    if (onSelectCity) onSelectCity(c);
  };

  useEffect(() => {
    setLocalCity(null);
  }, [selectedPrefecture]);

  const effectiveVenues = useMemo(() => {
    if (allVenues?.some((v) => typeof v.lat === "number")) return allVenues;
    return venueProfiles;
  }, [allVenues]);

  const mapStats = useMemo(
    () => buildPrefectureMapStats(effectiveVenues, globalVenueShows),
    [effectiveVenues, globalVenueShows]
  );

  const activeRegionObj = useMemo(
    () => JAPAN_8_REGIONS.find((r) => r.id === activeRegion) || JAPAN_8_REGIONS[0],
    [activeRegion]
  );

  const currentViewBox = useMemo(
    () => getZoomViewBox(selectedPrefecture, activeLayout),
    [selectedPrefecture, activeLayout]
  );

  const focusedPrefEntries = useMemo(() => {
    if (!selectedPrefecture) return [];
    if (selectedPrefecture === OVERSEAS_TARGET_KEY || selectedPrefecture === "overseas") {
      return OVERSEAS_COUNTRIES.map((c) => mapStats.byPrefecture[c]).filter(Boolean);
    }
    const single = mapStats.byPrefecture[selectedPrefecture];
    return single ? [single] : [];
  }, [selectedPrefecture, mapStats]);

  const focusedCities = useMemo(() => {
    const cities = [];
    for (const entry of focusedPrefEntries) {
      for (const c of entry.cities || []) {
        if (c.showCount > 0 || c.venueCount > 0) cities.push(c);
      }
    }
    return cities;
  }, [focusedPrefEntries]);

  const focusedVenuesRaw = useMemo(() => {
    const list = [];
    for (const entry of focusedPrefEntries) {
      for (const v of entry.venues || []) {
        if (v.showCount > 0 || (allVenues || []).some((av) => (av.name || av.canonical) === v.canonical)) {
          if (!activeCity || v.city === activeCity) list.push(v);
        }
      }
    }
    return list;
  }, [focusedPrefEntries, activeCity, allVenues]);

  const pinScale = 1 / Math.max(1, getZoomScaleFactor(currentViewBox));

  const spiderfiedFocusedVenues = useMemo(
    () => computeSpiderfyOffsets(focusedVenuesRaw, { radiusPx: Number((9 * pinScale).toFixed(2)) }),
    [focusedVenuesRaw, pinScale]
  );

  const activeVenueCanonical = selectedPrefecture ? hoveredVenue : null;
  const activePrefecture = selectedPrefecture || hoveredPref;

  const venueHudData = useMemo(() => {
    if (activeVenueCanonical) {
      const shows = globalVenueShows?.[activeVenueCanonical] || [];
      const profile = (allVenues || []).find((v) => (v.name || v.canonical) === activeVenueCanonical);
      const pref = profile?.prefecture || "";
      const city = profile?.city || "";
      const isSanin = pref === "島根縣" || pref === "鳥取縣" || activeVenueCanonical.includes("松江");
      const isHub = shows.length >= 16;

      return {
        type: "venue",
        title: localizeVenue(activeVenueCanonical),
        badgeText: isSanin ? t("venueMap.saninBadge") : `${shows.length} ${t("navigators.showsUnit")}`,
        badgeStyle: isSanin ? "bg-band text-band-ink" : isHub ? "bg-request text-request-ink" : "bg-band text-band-ink",
        subText: `${city ? `${t(`cities.${city}`, city)} · ` : ""}${t(`prefectures.${pref}`, pref)}`,
        actionText: t("venueMap.venueHudAction"),
        showCount: shows.length,
        onClick: () => onSelectVenue && onSelectVenue(activeVenueCanonical),
      };
    }

    if (activePrefecture) {
      const isOverseas = activePrefecture === OVERSEAS_TARGET_KEY || activePrefecture === "overseas";
      const prefStat = mapStats.byPrefecture[activePrefecture];
      const isSanin = prefStat?.isSaninSanctuary;
      const showsCount = isOverseas
        ? OVERSEAS_COUNTRIES.reduce((acc, c) => acc + (mapStats.byPrefecture[c]?.showCount || 0), 0)
        : prefStat?.showCount || 0;
      const venuesCount = isOverseas
        ? OVERSEAS_COUNTRIES.reduce((acc, c) => acc + (mapStats.byPrefecture[c]?.venueCount || 0), 0)
        : prefStat?.venueCount || 0;
      const isUnvisited = showsCount === 0;
      const prefName = isOverseas
        ? t("venueMap.overseasBadge", null, { count: mapStats.overseasCountryCount })
        : t(`prefectures.${activePrefecture}`, activePrefecture);
      const isClickable = !isUnvisited && !selectedPrefecture;

      return {
        type: "prefecture",
        title: prefName,
        badgeText: isSanin
          ? `🌱 ${t("venueMap.saninBadge")}`
          : isUnvisited
          ? t("venueMap.tierUnvisited")
          : t("venueMap.venueHudPrefBadge", null, { venues: venuesCount, shows: showsCount }),
        badgeStyle: isSanin
          ? "bg-band text-band-ink"
          : isUnvisited
          ? "bg-card text-muted border border-ink/30"
          : "bg-band text-band-ink",
        subText: isUnvisited
          ? t("venueMap.unvisitedNotice", null, { pref: prefName })
          : selectedPrefecture === activePrefecture
          ? t("venueMap.venuesMapZoomedHint")
          : t("venueMap.venuesMapExploreHint"),
        actionText: isClickable ? t("venueMap.venueHudZoomAction") : null,
        showCount: isUnvisited ? null : showsCount,
        onClick: isClickable ? () => onSelectPrefecture && onSelectPrefecture(activePrefecture) : null,
      };
    }

    return {
      type: "overview",
      title: t("venueMap.venuesMapOverviewTitle"),
      badgeText: `🇯🇵 ${mapStats.visitedJapanPrefectureCount}/${mapStats.totalJapanPrefectures} (${mapStats.completionPercent}%)`,
      badgeStyle: "bg-band text-band-ink",
      subText: t("venueMap.overseasBadge", null, { count: mapStats.overseasCountryCount }),
      actionText: t("venueMap.venuesMapExploreHint"),
      showCount: null,
      onClick: null,
    };
  }, [
    activeVenueCanonical,
    activePrefecture,
    globalVenueShows,
    allVenues,
    mapStats,
    selectedPrefecture,
    onSelectVenue,
    onSelectPrefecture,
    localizeVenue,
    t,
  ]);

  const renderSvg = (inModal = false) => (
    <MapBaseSvg
      viewBox={currentViewBox}
      svgClassName={`block w-full select-none transition-all duration-300 motion-reduce:transition-none ${
        inModal
          ? "h-full w-full object-contain"
          : compact
          ? "h-[360px] sm:h-[400px] w-full object-contain"
          : selectedPrefecture
          ? "h-[280px] sm:h-[300px] md:h-full md:max-h-[440px] object-contain"
          : "h-auto"
      }`}
      inModal={inModal}
      isPortrait={isPortrait}
      modalZoom={modalZoom}
      modalPan={modalPan}
      getZoneTransform={getZoneTransform}
      showGraticule={!selectedPrefecture}
      selectedPrefecture={selectedPrefecture}
      dimUnselected={true}
      hoveredPref={hoveredPref}
      onHoverPref={setHoveredPref}
      activeRegionObj={activeRegionObj}
      mapStats={mapStats}
      onSelectPrefecture={onSelectPrefecture}
      shouldShowInsetLabel={(geo) =>
        !selectedPrefecture || selectedPrefecture === geo.prefecture || selectedPrefecture === OVERSEAS_TARGET_KEY
      }
    >
      {selectedPrefecture && (
        <g data-testid="venue-pins-layer">
          {spiderfiedFocusedVenues.map((v) => {
            if (!v.svgPoint) return null;
            const isHighlighted = hoveredVenue === v.canonical || selectedVenue === v.canonical;
            const locVenueName = localizeVenue(v.canonical);
            const locCityName = v.city ? t(`cities.${v.city}`, v.city) : "";
            const pinAria = t("venueMap.pinAria", null, {
              venue: locVenueName,
              city: locCityName,
              shows: v.showCount,
            });
            const pt = projectPointToLayout(v.svgPoint, activeLayout);

            return (
              <g key={v.canonical}>
                {v.isSpiderfied && (
                  <line
                    x1={pt.anchorX}
                    y1={pt.anchorY}
                    x2={pt.x}
                    y2={pt.y}
                    stroke="var(--color-ink)"
                    strokeWidth="0.9"
                    strokeDasharray="1.5 1.5"
                  />
                )}
                <g
                  transform={`translate(${pt.x}, ${pt.y})`}
                  data-testid="venue-map-pin"
                  data-venue={v.canonical}
                  role="button"
                  tabIndex={0}
                  aria-label={pinAria}
                  onMouseEnter={() => setHoveredVenue(v.canonical)}
                  onMouseLeave={() => setHoveredVenue(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredVenue(v.canonical);
                    if (onSelectVenue) onSelectVenue(v.canonical);
                    if (inModal) setIsFullscreen(false);
                  }}
                  onKeyDown={(e) =>
                    handleKeyActivate(e, () => {
                      if (onSelectVenue) onSelectVenue(v.canonical);
                      if (inModal) setIsFullscreen(false);
                    })
                  }
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-band focus:outline-none"
                >
                  <circle cx="0" cy="0" r={Math.max(16 * pinScale, 14)} fill="transparent" pointerEvents="all" />
                  <circle
                    cx="0"
                    cy="0"
                    r={(isHighlighted ? 6.5 : 4.8) * pinScale}
                    fill={isHighlighted ? "var(--color-request)" : "var(--color-band)"}
                    stroke="var(--color-ink)"
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />
                  <text
                    x="0"
                    y={2.5 * pinScale}
                    textAnchor="middle"
                    fontFamily="var(--font-mono)"
                    fontSize={6.5 * pinScale}
                    fontWeight="bold"
                    fill={isHighlighted ? "var(--color-card)" : "var(--color-band-ink)"}
                  >
                    {v.showCount}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      )}
    </MapBaseSvg>
  );

  const renderVenueCards = (inModal = false) =>
    spiderfiedFocusedVenues.map((v) => {
      const isHighlighted = hoveredVenue === v.canonical || selectedVenue === v.canonical;
      return (
        <button
          key={v.canonical}
          type="button"
          data-testid={inModal ? "modal-venue-card" : "map-venue-card"}
          ref={
            inModal
              ? undefined
              : (el) => {
                  if (el) cardRefs.current.set(v.canonical, el);
                  else cardRefs.current.delete(v.canonical);
                }
          }
          onMouseEnter={inModal ? undefined : () => setHoveredVenue(v.canonical)}
          onMouseLeave={inModal ? undefined : () => setHoveredVenue(null)}
          onClick={() => {
            if (onSelectVenue) onSelectVenue(v.canonical);
            if (inModal) setIsFullscreen(false);
          }}
          className={`w-full flex items-center justify-between gap-2 rounded-[3px] border px-3 ${
            inModal ? "py-1.5" : "py-2"
          } text-left cursor-pointer transition-colors motion-reduce:transition-none ${
            isHighlighted
              ? "border-ink bg-band text-band-ink font-bold shadow-xs"
              : "border-line-soft bg-paper text-ink hover:border-ink hover:bg-tape-tint/40"
          }`}
        >
          <div className="min-w-0">
            <div className="truncate text-[13px] font-bold">{localizeVenue(v.canonical)}</div>
            <div className="truncate text-[11px] opacity-80">{v.city ? t(`cities.${v.city}`, v.city) : ""}</div>
          </div>
          <span className="shrink-0 rounded-[3px] border border-ink/30 bg-card px-2 py-0.5 font-mono text-[11px] font-bold text-ink tabular-nums">
            {v.showCount} {t("navigators.showsUnit")}
          </span>
        </button>
      );
    });

  const prefTitle = selectedPrefecture
    ? t("venueMap.venuesInPrefTitle", null, {
        pref: t(`prefectures.${selectedPrefecture}`, selectedPrefecture),
        venues: focusedVenuesRaw.length,
        shows: focusedPrefEntries.reduce((s, e) => s + e.showCount, 0),
      })
    : t("venueMap.venuesMapOverviewTitle");

  return (
    <div ref={containerRef} className="space-y-3 scroll-mt-14" data-testid="venue-map-container">
      {/* Top Status & Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-ink/30 bg-paper px-3 py-2 text-[12px]">
        <div className="flex flex-wrap items-center gap-2 font-mono font-bold text-ink">
          <span className="inline-flex items-center gap-1 rounded-[3px] bg-band px-2 py-0.5 text-band-ink border border-ink/40 shadow-xs">
            {t("venueMap.completionBadge", null, {
              visited: mapStats.visitedJapanPrefectureCount,
              total: mapStats.totalJapanPrefectures,
              percent: mapStats.completionPercent,
            })}
          </span>
          <span className="inline-flex items-center gap-1 rounded-[3px] bg-card px-2 py-0.5 text-ink border border-ink/30">
            {t("venueMap.overseasBadge", null, { count: mapStats.overseasCountryCount })}
          </span>
        </div>
      </div>

      {/* Main Map & Drilldown Region */}
      <div
        className={
          selectedPrefecture
            ? "grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-stretch"
            : "space-y-3"
        }
      >
        <div className={selectedPrefecture ? "md:col-span-5 flex flex-col" : ""}>
          <div className="relative rounded-[3px] border-[1.5px] border-ink bg-paper shadow-xs overflow-hidden flex flex-col flex-1">
            <div className="relative flex items-center justify-center overflow-hidden flex-1">
              {!hideControls && (
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-2">
                  {selectedPrefecture && (
                    <button
                      type="button"
                      data-testid="map-reset-zoom-btn"
                      onClick={() => onSelectPrefecture && onSelectPrefecture(null)}
                      aria-label={t("venueMap.backToNationalAria")}
                      className="rounded-[3px] border-[1.5px] border-ink bg-band px-2.5 py-1 font-mono text-[11px] font-extrabold text-band-ink shadow-xs hover:bg-card cursor-pointer transition-colors motion-reduce:transition-none"
                    >
                      {t("venueMap.backToNational")}
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="map-fullscreen-btn"
                    onClick={() => setIsFullscreen(true)}
                    aria-label={t("venueMap.fullscreenAria")}
                    className="rounded-[3px] border-[1.5px] border-ink bg-card px-2.5 py-1 font-mono text-[11px] font-extrabold text-ink shadow-xs hover:bg-band hover:text-band-ink cursor-pointer transition-colors motion-reduce:transition-none"
                  >
                    {t("venueMap.fullscreen")}
                  </button>
                </div>
              )}

              {/* Desktop floating HUD card inside map */}
              {venueHudData && !selectedPrefecture && (
                <div
                  data-testid="venue-hud-card"
                  className={`hidden md:block absolute bottom-2.5 left-2.5 z-10 max-w-[280px] rounded-[3px] border-[1.5px] border-ink bg-card p-2 sm:p-2.5 shadow-sm select-none transition-colors ${
                    venueHudData.onClick
                      ? "hover:border-band cursor-pointer focus:outline-none focus:ring-2 focus:ring-band"
                      : "cursor-default"
                  }`}
                  role={venueHudData.onClick ? "button" : undefined}
                  tabIndex={venueHudData.onClick ? 0 : undefined}
                  onClick={venueHudData.onClick || undefined}
                  onKeyDown={(e) => {
                    if (venueHudData.onClick) handleKeyActivate(e, venueHudData.onClick);
                  }}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] font-mono text-[10px] font-bold uppercase tracking-wider ${venueHudData.badgeStyle}`}
                    >
                      {venueHudData.badgeText}
                    </span>
                    {venueHudData.showCount != null && (
                      <span className="font-mono text-[11px] font-extrabold text-muted tabular-nums">
                        {venueHudData.showCount} {t("navigators.showsUnit")}
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-[12px] sm:text-[13px] leading-tight text-ink break-words my-1">
                    {venueHudData.title}
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-1 text-[10px] sm:text-[11px] text-muted font-mono border-t border-dashed border-ink/20 pt-1">
                    <span className="truncate">{venueHudData.subText}</span>
                    {venueHudData.actionText && (
                      <span className="text-[10px] font-bold text-band-ink shrink-0">{venueHudData.actionText}</span>
                    )}
                  </div>
                </div>
              )}

              {renderSvg(false)}
            </div>

            {/* Mobile Docked Status Ribbon */}
            {venueHudData && (
              <div
                data-testid="venue-hud-card"
                className={`md:hidden border-t border-ink/20 bg-card px-3 py-2 flex items-center justify-between gap-2 select-none ${
                  venueHudData.onClick ? "cursor-pointer active:bg-tape-tint/50" : ""
                }`}
                role={venueHudData.onClick ? "button" : undefined}
                tabIndex={venueHudData.onClick ? 0 : undefined}
                onClick={venueHudData.onClick || undefined}
                onKeyDown={(e) => {
                  if (venueHudData.onClick) handleKeyActivate(e, venueHudData.onClick);
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] font-mono text-[10px] font-bold uppercase tracking-wider ${venueHudData.badgeStyle}`}
                  >
                    {venueHudData.badgeText}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[12px] leading-tight text-ink">{venueHudData.title}</div>
                    <div className="truncate text-[10px] text-muted font-mono">{venueHudData.subText}</div>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-1.5">
                  {venueHudData.showCount != null && (
                    <span className="font-mono text-[11px] font-extrabold text-muted tabular-nums">
                      {venueHudData.showCount} {t("navigators.showsUnit")}
                    </span>
                  )}
                  {venueHudData.actionText && (
                    <span className="rounded-[2px] bg-band px-1.5 py-0.5 font-mono text-[10px] font-bold text-band-ink">
                      {venueHudData.actionText}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Regional & Prefecture Text Navigator */}
        {!selectedPrefecture && (
          <div className="space-y-1.5" data-testid="macro-venue-navigator-dock">
            <RegionalPrefecturePicker
              mapStats={mapStats}
              hoveredPref={hoveredPref}
              onHoverPrefecture={setHoveredPref}
              onSelectPrefecture={(pref) => onSelectPrefecture && onSelectPrefecture(pref)}
              activeRegion={activeRegion}
              onSelectRegion={setActiveRegion}
            />
            <p className="m-0 font-mono text-[11px] text-muted">{t("venueMap.clickHint")}</p>
          </div>
        )}

        {/* Drilled-Down Prefecture City Pills & Synchronized Venue Cards List */}
        {selectedPrefecture && (
          <div
            className="flex md:col-span-7 rounded-[3px] border-[1.5px] border-ink bg-card p-3 sm:p-4 shadow-xs flex-col max-h-[360px] md:max-h-[440px] space-y-2.5 overflow-hidden"
            data-testid="map-drilldown-panel"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-2 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[13px] font-extrabold text-ink">{prefTitle}</span>
                {focusedPrefEntries.some((e) => e.isSaninSanctuary) && (
                  <span className="rounded-[3px] bg-band px-2 py-0.5 font-mono text-[11px] font-bold text-band-ink border border-ink/40">
                    {t("venueMap.saninBadge")}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectPrefecture && onSelectPrefecture(null)}
                className="rounded-[3px] border border-ink/40 bg-paper px-2.5 py-1 font-mono text-[11px] font-bold text-ink hover:bg-band hover:text-band-ink cursor-pointer transition-colors"
              >
                {t("venueMap.backToNational")}
              </button>
            </div>

            <CityFilterPills
              focusedCities={focusedCities}
              activeCity={activeCity}
              setActiveCity={setActiveCity}
            />

            {spiderfiedFocusedVenues.length === 0 ? (
              <p className="m-0 py-2 text-[12px] text-muted">
                {t("venueMap.unvisitedNotice", null, {
                  pref: t(`prefectures.${selectedPrefecture}`, selectedPrefecture),
                })}
              </p>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">{renderVenueCards(false)}</div>
            )}
          </div>
        )}

        {/* Fullscreen Interactive Map Modal */}
        {isFullscreen && (
          <MapFullscreenModal
            title={prefTitle}
            badgeText={!selectedPrefecture ? `${mapStats.completionPercent}%` : null}
            showBackButton={Boolean(selectedPrefecture)}
            onBack={() => onSelectPrefecture && onSelectPrefecture(null)}
            onClose={() => setIsFullscreen(false)}
            compactFrame={Boolean(selectedPrefecture)}
            modalZoom={modalZoom}
            setModalZoom={setModalZoom}
            setModalPan={setModalPan}
            handleTouchStart={handleTouchStart}
            handleTouchMove={handleTouchMove}
            handleTouchEnd={handleTouchEnd}
            mapSvg={renderSvg(true)}
          >
            {!selectedPrefecture ? (
              <div className="shrink-0 pt-2 border-t border-ink/20 mt-1 space-y-1">
                <RegionalPrefecturePicker
                  mapStats={mapStats}
                  hoveredPref={hoveredPref}
                  onHoverPrefecture={setHoveredPref}
                  onSelectPrefecture={(pref) => onSelectPrefecture && onSelectPrefecture(pref)}
                  activeRegion={activeRegion}
                  onSelectRegion={setActiveRegion}
                />
                <div className="text-center font-mono text-[11px] text-muted">
                  🇯🇵 {t("venueMap.clickHint")}
                </div>
              </div>
            ) : (
              <div className="mt-2.5 flex-1 min-h-0 flex flex-col rounded-[3px] border-[1.5px] border-ink bg-card p-3 shadow-xs shrink-0 overflow-hidden">
                <CityFilterPills
                  focusedCities={focusedCities}
                  activeCity={activeCity}
                  setActiveCity={setActiveCity}
                  compact={true}
                />
                <div className="flex-1 overflow-y-auto space-y-1.5 pt-2 custom-scrollbar">
                  {renderVenueCards(true)}
                </div>
              </div>
            )}
          </MapFullscreenModal>
        )}
      </div>
    </div>
  );
}

export default VenueExplorerMap;
