import { useState, useMemo, useEffect, useRef } from "react";
import {
  projectPointToLayout,
  buildPrefectureMapStats,
  buildJourneySequence,
  lookupVenueProfile,
} from "../../lib/venue-map.js";
import {
  buildTransitPath,
  pointOnTransit,
  tangentAngleOnTransit,
  computeFollowCamViewBox,
} from "../../lib/journey-playback.js";
import { useJourneyPlayback } from "../../lib/use-journey-playback.js";
import { JourneyPlaybackControls } from "../JourneyPlaybackControls.jsx";
import { venueProfiles, venueProfilesByCanonical } from "../../lib/locales/venues.js";
import { useI18n } from "../../lib/i18n.jsx";
import { BandEnsembleHUD } from "./BandAnimalAvatars.jsx";
import { TourVan3D, TourAirplane3D } from "./TourVehicles.jsx";
import { MapBaseSvg, MapFullscreenModal, useMapViewport, handleKeyActivate } from "./MapBaseSvg.jsx";

const EMPTY_LIST = [];

/**
 * Animated Tour Journey route map with 3D vehicles, comet-trail footprint,
 * follow-cam, and ensemble/solo HUD (ADR-0124, ADR-0147).
 */
export function JourneyRouteMap({
  layout = "auto",
  allVenues = [],
  globalVenueShows = null,
  journey: incomingJourney = null,
  rawShows = null,
  onSelectShow,
  playbackOptions = null,
  isPersonal = false,
  hideControls = false,
  hidePlayback = false,
  hideHud = false,
  compact = false,
  controlledPlayback = null,
}) {
  const { t, localizeVenue } = useI18n();
  const [hoveredPref, setHoveredPref] = useState(null);
  const containerRef = useRef(null);

  const journey = useMemo(() => {
    if (incomingJourney) return incomingJourney;
    if (!rawShows?.length) return null;
    const seq = buildJourneySequence(rawShows, venueProfilesByCanonical, { includeTvBroadcasts: false });
    if (seq && isPersonal) seq.isPersonal = true;
    return seq;
  }, [incomingJourney, rawShows, isPersonal]);

  const effectiveVenueShows = useMemo(() => {
    if (globalVenueShows) return globalVenueShows;
    const map = new Map();
    for (const stop of journey?.stops || []) {
      if (!map.has(stop.venue)) map.set(stop.venue, []);
      map.get(stop.venue).push(stop);
    }
    return map;
  }, [globalVenueShows, journey]);

  const viewport = useMapViewport({ layout });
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

  const effectiveVenues = useMemo(() => {
    if (allVenues?.some((v) => typeof v.lat === "number")) return allVenues;
    return venueProfiles;
  }, [allVenues]);

  const mapStats = useMemo(
    () => buildPrefectureMapStats(effectiveVenues, effectiveVenueShows),
    [effectiveVenues, effectiveVenueShows]
  );

  const journeyStops = journey?.stops || EMPTY_LIST;
  const journeyTransitions = journey?.transitions || EMPTY_LIST;
  const internalPlayback = useJourneyPlayback(journeyTransitions, playbackOptions || undefined);
  const playback = controlledPlayback || internalPlayback;
  const { frame } = playback;
  const [finaleOverview, setFinaleOverview] = useState(playbackOptions?.initialProgress === "end");
  const effectiveIsPersonal = Boolean(isPersonal || journey?.isPersonal);

  useEffect(() => {
    if (!frame.isComplete) {
      setFinaleOverview(false);
      return;
    }
    const timer = setTimeout(() => setFinaleOverview(true), 1800);
    return () => clearTimeout(timer);
  }, [frame.isComplete]);

  const arrivedStopIndex = Math.min(
    frame.arrivedStopIndex ?? frame.completedLegs,
    Math.max(0, journeyStops.length - 1)
  );

  const activeReachedPrefectures = useMemo(() => {
    if (!journeyStops.length) return null;
    const reached = new Set();
    const reachedStops = journeyStops.slice(0, arrivedStopIndex + 1);
    for (const stop of reachedStops) {
      const pref = stop.prefecture || lookupVenueProfile?.(stop.venue)?.prefecture;
      if (pref) reached.add(pref);
    }
    return reached;
  }, [journeyStops, arrivedStopIndex]);

  const currentStop = journeyStops[arrivedStopIndex] || null;
  const currentStopPoint = currentStop?.svgPoint
    ? projectPointToLayout(currentStop.svgPoint, activeLayout)
    : null;
  const activeLeg = frame.currentLeg;
  const activeLegFrom = activeLeg?.fromSvg ? projectPointToLayout(activeLeg.fromSvg, activeLayout) : null;
  const activeLegTo = activeLeg?.toSvg ? projectPointToLayout(activeLeg.toSvg, activeLayout) : null;
  const activeLegPath =
    activeLeg && activeLeg.transitMode !== "stay" && activeLegFrom && activeLegTo
      ? buildTransitPath(activeLegFrom, activeLegTo, activeLeg.transitMode)
      : "";
  const vehiclePoint =
    activeLeg && activeLeg.transitMode !== "stay" && activeLegFrom && activeLegTo
      ? pointOnTransit(activeLegFrom, activeLegTo, activeLeg.transitMode, frame.legT)
      : null;
  const vehicleAngle = useMemo(() => {
    if (!activeLeg || activeLeg.transitMode === "stay" || !activeLegFrom || !activeLegTo) return 0;
    return tangentAngleOnTransit(activeLegFrom, activeLegTo, activeLeg.transitMode, frame.legT);
  }, [activeLeg, activeLegFrom, activeLegTo, frame.legT]);

  const [lastHeading, setLastHeading] = useState(0);
  useEffect(() => {
    if (activeLeg && activeLeg.transitMode !== "stay" && activeLegFrom && activeLegTo) {
      setLastHeading(tangentAngleOnTransit(activeLegFrom, activeLegTo, activeLeg.transitMode, frame.legT));
    }
  }, [activeLeg, activeLegFrom, activeLegTo, frame.legT]);

  const effectiveHeading = activeLeg && activeLeg.transitMode !== "stay" ? vehicleAngle : lastHeading;

  const cameraFocusPoint = useMemo(() => {
    if (vehiclePoint) {
      const fromZone = activeLeg?.fromSvg?.zone || "main";
      const toZone = activeLeg?.toSvg?.zone || "main";
      const zone = fromZone === toZone ? fromZone : frame.legT >= 0.5 ? toZone : fromZone;
      return { x: vehiclePoint.x, y: vehiclePoint.y, zone };
    }
    return currentStopPoint || null;
  }, [vehiclePoint, activeLeg, currentStopPoint, frame.legT]);

  const currentViewBox = useMemo(
    () =>
      computeFollowCamViewBox(cameraFocusPoint, {
        cameraMode: playback.cameraMode,
        isComplete: finaleOverview,
        layout: activeLayout,
      }),
    [cameraFocusPoint, playback.cameraMode, finaleOverview, activeLayout]
  );

  const isMoving = Boolean(activeLeg && activeLeg.transitMode !== "stay");
  const destStop = activeLeg && activeLeg.toIndex != null ? journeyStops[activeLeg.toIndex] : null;
  const hudStop = isMoving && destStop ? destStop : currentStop;

  const footprintLegs = useMemo(
    () =>
      journeyTransitions.slice(0, frame.completedLegs).map((tr) => {
        const isRecentTail = tr.index >= frame.completedLegs - 4;
        const tier = isRecentTail ? "tail" : "historic";
        const opacity = isRecentTail ? "0.55" : "0.18";
        const fromPt = tr.fromSvg ? projectPointToLayout(tr.fromSvg, activeLayout) : null;
        const toPt = tr.toSvg ? projectPointToLayout(tr.toSvg, activeLayout) : null;
        if (tr.transitMode === "stay") {
          if (!fromPt) return null;
          return (
            <circle
              key={`footprint-stay-${tr.index}`}
              data-leg-state="footprint"
              data-leg-tier={tier}
              data-leg-mode="stay"
              cx={fromPt.x}
              cy={fromPt.y}
              r={isRecentTail ? "5.5" : "4"}
              fill="none"
              stroke="var(--color-band)"
              strokeWidth={isRecentTail ? "1.5" : "0.9"}
              opacity={opacity}
              vectorEffect="non-scaling-stroke"
            />
          );
        }
        if (!fromPt || !toPt) return null;
        const d = buildTransitPath(fromPt, toPt, tr.transitMode);
        if (!d) return null;
        return (
          <path
            key={`footprint-${tr.index}`}
            data-leg-state="footprint"
            data-leg-tier={tier}
            data-leg-mode={tr.transitMode}
            d={d}
            fill="none"
            stroke={tr.transitMode === "flight" ? "var(--color-request)" : "var(--color-solo)"}
            strokeWidth={isRecentTail ? "1.8" : "1.0"}
            strokeDasharray={tr.transitMode === "flight" ? "4 3" : undefined}
            strokeLinecap="round"
            opacity={opacity}
            vectorEffect="non-scaling-stroke"
          />
        );
      }),
    [journeyTransitions, frame.completedLegs, activeLayout]
  );

  const arrivedPastStops = useMemo(
    () =>
      journeyStops.slice(0, arrivedStopIndex).map((stop) => {
        if (!stop.svgPoint) return null;
        const pt = projectPointToLayout(stop.svgPoint, activeLayout);
        const isStart = stop.isFirst;
        const isFinal = stop.isFinal;
        return (
          <g
            key={`arrived-stop-${stop.showId}-${stop.index}`}
            data-testid="journey-stop-marker"
            data-stop-id={stop.showId}
            data-stop-number={stop.stopNumber}
            data-stop-role={isStart ? "start" : isFinal ? "final" : "intermediate"}
            data-stop-state="footprint"
            transform={`translate(${pt.x}, ${pt.y})`}
            role="button"
            tabIndex={0}
            aria-label={`${stop.date} ${localizeVenue(stop.venue)}`}
            onClick={() => {
              if (onSelectShow) onSelectShow(stop.showId);
              if (isFullscreen) setIsFullscreen(false);
            }}
            onKeyDown={(e) =>
              handleKeyActivate(e, () => {
                if (onSelectShow) onSelectShow(stop.showId);
                if (isFullscreen) setIsFullscreen(false);
              })
            }
            className="cursor-pointer group/stop"
          >
            <circle r="12" fill="transparent" pointerEvents="all" />
            <circle
              r="2.8"
              fill={isStart ? "var(--color-tape)" : isFinal ? "var(--color-request)" : "var(--color-card)"}
              stroke="var(--color-ink)"
              strokeWidth="1.0"
              vectorEffect="non-scaling-stroke"
              className="group-hover/stop:r-[4.2] group-hover/stop:stroke-[1.8] transition-all"
            />
          </g>
        );
      }),
    [journeyStops, arrivedStopIndex, activeLayout, onSelectShow, isFullscreen, setIsFullscreen, localizeVenue]
  );

  const renderSvg = (inModal = false) => (
    <MapBaseSvg
      viewBox={currentViewBox}
      svgClassName={`block w-full select-none transition-all duration-300 motion-reduce:transition-none ${
        inModal
          ? "h-full w-full object-contain"
          : compact
          ? "h-[360px] sm:h-[400px] w-full object-contain"
          : isPortrait
          ? "h-auto w-full md:h-[640px] object-contain"
          : "h-[420px] sm:h-[520px] md:h-[640px] w-full object-contain"
      }`}
      inModal={inModal}
      isPortrait={isPortrait}
      modalZoom={modalZoom}
      modalPan={modalPan}
      getZoneTransform={getZoneTransform}
      showGraticule={true}
      hoveredPref={hoveredPref}
      onHoverPref={setHoveredPref}
      mapStats={mapStats}
      resolvePrefTier={(geo, stat) =>
        activeReachedPrefectures && activeReachedPrefectures.has(geo.prefecture)
          ? stat.tier !== "unvisited"
            ? stat.tier
            : geo.prefecture === "島根縣" || geo.prefecture === "鳥取縣"
            ? "sanctuary_or_hub"
            : "visited"
          : "unvisited"
      }
      shouldShowInsetLabel={(geo) => Boolean(activeReachedPrefectures && activeReachedPrefectures.has(geo.prefecture))}
    >
      {journey && (
        <g data-testid="journey-route-layer">
          <g data-testid="journey-footprint-layer">{footprintLegs}</g>
          <g data-testid="journey-arrived-stops-layer">{arrivedPastStops}</g>

          {activeLeg && activeLeg.transitMode === "stay" && activeLegFrom && (
            <g
              data-leg-state="active-stay"
              data-leg-mode="stay"
              transform={`translate(${activeLegFrom.x}, ${activeLegFrom.y})`}
              pointerEvents="none"
            >
              {playback.isPlaying && (
                <>
                  <circle r="16" fill="var(--color-band)" opacity="0.35" className="animate-ping" />
                  <circle r="10" fill="none" stroke="var(--color-band)" strokeWidth="1.8" opacity="0.7" className="animate-pulse" />
                </>
              )}
              <circle
                r="5"
                fill="none"
                stroke="var(--color-band)"
                strokeWidth="2"
                strokeDasharray="2 2"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )}

          {activeLeg && activeLeg.transitMode !== "stay" && activeLegPath && (
            <path
              data-leg-state="active"
              data-leg-mode={activeLeg.transitMode}
              d={activeLegPath}
              fill="none"
              stroke={activeLeg.transitMode === "flight" ? "var(--color-request)" : "var(--color-solo)"}
              strokeWidth="2.4"
              strokeDasharray="100"
              strokeDashoffset={100 - frame.legT * 100}
              pathLength="100"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}

          {currentStopPoint && currentStop && (
            <g
              data-testid="journey-current-stop"
              data-stop-id={currentStop.showId}
              data-stop-number={currentStop.stopNumber}
              data-stop-role={currentStop.isFirst ? "start" : currentStop.isFinal ? "final" : "intermediate"}
              transform={`translate(${currentStopPoint.x}, ${currentStopPoint.y})`}
              role="button"
              tabIndex={0}
              aria-label={`${currentStop.date} ${localizeVenue(currentStop.venue)}`}
              onClick={() => {
                if (onSelectShow) onSelectShow(currentStop.showId);
                if (inModal) setIsFullscreen(false);
              }}
              onKeyDown={(e) =>
                handleKeyActivate(e, () => {
                  if (onSelectShow) onSelectShow(currentStop.showId);
                  if (inModal) setIsFullscreen(false);
                })
              }
              className="cursor-pointer"
            >
              {playback.isPlaying && (
                <circle r="14" fill="var(--color-band)" opacity="0.35" className="animate-ping" pointerEvents="none" />
              )}
              <g data-testid="journey-stop-marker" data-stop-id={currentStop.showId} data-stop-state="current">
                <circle
                  r="6.5"
                  fill={currentStop.isFinal ? "var(--color-request)" : "var(--color-band)"}
                  stroke="var(--color-ink)"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  y="2.6"
                  textAnchor="middle"
                  fontFamily="var(--font-mono)"
                  fontSize={String(currentStop.stopNumber).length > 2 ? 5.6 : 7}
                  fontWeight="bold"
                  fill={currentStop.isFinal ? "var(--color-card)" : "var(--color-band-ink)"}
                  aria-hidden="true"
                >
                  {currentStop.isFirst ? "S" : currentStop.isFinal ? "F" : currentStop.stopNumber}
                </text>
              </g>
            </g>
          )}

          {activeLeg && vehiclePoint && frame.legT >= 0 && (
            <g
              data-testid="journey-vehicle-marker"
              data-leg-mode={activeLeg.transitMode}
              transform={`translate(${vehiclePoint.x}, ${vehiclePoint.y})`}
              pointerEvents="none"
            >
              {activeLeg.transitMode === "flight" ? (
                <TourAirplane3D
                  angle={effectiveHeading}
                  scale={playback.cameraMode === "overview" || finaleOverview ? 1.4 : 0.72}
                  isPersonal={effectiveIsPersonal}
                />
              ) : (
                <TourVan3D
                  angle={effectiveHeading}
                  scale={playback.cameraMode === "overview" || finaleOverview ? 1.35 : 0.7}
                  isPersonal={effectiveIsPersonal}
                />
              )}
            </g>
          )}
        </g>
      )}
    </MapBaseSvg>
  );

  const hudBadgeClass = isMoving
    ? "bg-solo text-solo-ink"
    : hudStop?.isFinal
    ? "bg-request text-request-ink"
    : "bg-band text-band-ink";

  const hudBadgeLabel = hudStop
    ? isMoving
      ? `${activeLeg?.transitMode === "flight" ? "✈️ " : "🚐 "}${t("venueMap.hudNextStop", null, { n: hudStop.stopNumber })}`
      : hudStop.isFinal
      ? `🏁 ${t("venueMap.hudFinale")}`
      : hudStop.isFirst
      ? `🎸 ${t("venueMap.hudStart")}`
      : activeLeg?.transitMode === "stay"
      ? `🏕️ ${t("venueMap.hudStay")}`
      : `📍 ${t("venueMap.hudArrivedStop", null, { n: hudStop.stopNumber })}`
    : "";

  return (
    <div ref={containerRef} className="space-y-3 scroll-mt-14" data-testid="venue-map-container">
      <div className="space-y-3">
        <div>
          <div className="relative rounded-[3px] border-[1.5px] border-ink bg-paper shadow-xs overflow-hidden flex flex-col flex-1">
            <div className="relative flex items-center justify-center overflow-hidden flex-1">
              {!hideControls && (
                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-2">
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
              {renderSvg(false)}
            </div>

            {hudStop && !effectiveIsPersonal && (
              <div className="border-t border-ink/20 bg-paper px-2 py-1.5 md:border-t-0 md:bg-transparent md:p-0 md:flex flex-col gap-1.5 md:absolute md:bottom-2.5 md:left-2.5 md:z-10 md:max-w-[280px]">
                <BandEnsembleHUD
                  state={isMoving ? "moving" : activeLeg?.transitMode === "stay" ? "stay" : "arrived"}
                  isFinal={Boolean(hudStop.isFinal && !isMoving)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Docked Journey HUD Ribbon */}
        {hudStop && !hideHud && (
          <div data-testid="journey-hud-dock">
            <div
              data-testid="journey-hud-card"
              className="border-[1.5px] border-ink bg-card p-2 sm:p-2.5 rounded-[3px] shadow-2xs select-none hover:border-band cursor-pointer focus:outline-none focus:ring-2 focus:ring-band transition-colors active:bg-tape-tint/50"
              role="button"
              tabIndex={0}
              onClick={() => onSelectShow && onSelectShow(hudStop.showId)}
              onKeyDown={(e) => handleKeyActivate(e, () => onSelectShow && onSelectShow(hudStop.showId))}
              aria-label={t("venueMap.hudViewShowAria", null, {
                date: hudStop.date,
                venue: localizeVenue(hudStop.venue),
              })}
            >
              <div className="hidden md:flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] font-mono text-[10px] font-bold uppercase tracking-wider ${hudBadgeClass}`}>
                    {isMoving && <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />}
                    {hudBadgeLabel}
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-muted shrink-0 tabular-nums">
                    {hudStop.date}
                  </span>
                  <span className="text-line-soft select-none" aria-hidden="true">|</span>
                  <span className="font-bold text-[13px] text-ink leading-tight truncate">
                    {localizeVenue(hudStop.venue)}
                  </span>
                  <span className="text-[11px] text-muted font-mono shrink-0">
                    ({hudStop.city ? `${t(`cities.${hudStop.city}`, hudStop.city)} · ` : ""}
                    {t(`prefectures.${hudStop.prefecture}`, hudStop.prefecture)})
                  </span>
                </div>
                <span className="shrink-0 rounded-[2px] bg-band px-2.5 py-1 font-mono text-[10px] font-bold text-band-ink shadow-2xs hover:brightness-105 transition-all">
                  SETLIST ➔
                </span>
              </div>

              <div className="md:hidden flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] font-mono text-[10px] font-bold uppercase tracking-wider ${hudBadgeClass}`}>
                      {isMoving && <span className="h-1.5 w-1.5 rounded-full bg-current animate-ping" />}
                      {hudBadgeLabel}
                    </span>
                    <span className="font-mono text-[11px] font-extrabold text-muted">{hudStop.date}</span>
                  </div>
                  <span className="shrink-0 rounded-[2px] bg-band px-2 py-0.5 font-mono text-[10px] font-bold text-band-ink shadow-2xs">
                    SETLIST ➔
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-1 border-t border-dashed border-ink/20 text-ink">
                  <span className="font-bold text-[13px] leading-snug break-words">{localizeVenue(hudStop.venue)}</span>
                  <span className="text-[11px] text-muted font-mono shrink-0">
                    {hudStop.city ? `${t(`cities.${hudStop.city}`, hudStop.city)} · ` : ""}
                    {t(`prefectures.${hudStop.prefecture}`, hudStop.prefecture)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {journey && !hidePlayback && (
          <div data-testid="journey-playback-dock" className="shrink-0 -mt-1 md:mt-0">
            <JourneyPlaybackControls playback={playback} stops={journeyStops} />
          </div>
        )}

        {isFullscreen && (
          <MapFullscreenModal
            title={t("venueMap.journeyTitle", "全生涯巡演足跡")}
            onClose={() => setIsFullscreen(false)}
            modalZoom={modalZoom}
            setModalZoom={setModalZoom}
            setModalPan={setModalPan}
            handleTouchStart={handleTouchStart}
            handleTouchMove={handleTouchMove}
            handleTouchEnd={handleTouchEnd}
            mapSvg={renderSvg(true)}
          >
            {journey && (
              <div className="mt-2 shrink-0">
                <JourneyPlaybackControls playback={playback} stops={journeyStops} />
              </div>
            )}
          </MapFullscreenModal>
        )}
      </div>
    </div>
  );
}

export default JourneyRouteMap;
