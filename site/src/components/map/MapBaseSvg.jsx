import { useState, useEffect, useRef } from "react";
import {
  OVERSEAS_INSET_BOUNDS,
  OKINAWA_INSET_BOUNDS,
  PORTRAIT_OVERSEAS_INSET_BOUNDS,
  PORTRAIT_OKINAWA_INSET_BOUNDS,
  OVERSEAS_TARGET_KEY,
  MAIN_PORTRAIT_OFFSET,
  OVERSEAS_PORTRAIT_OFFSET,
  OKINAWA_PORTRAIT_OFFSET,
} from "../../lib/venue-map.js";
import { PREFECTURE_PATHS, MAP_GRATICULE_PATHS } from "../../lib/japan-map-paths.js";
import { useI18n } from "../../lib/i18n.jsx";

export function handleKeyActivate(e, callback) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    callback();
  }
}

/**
 * Shared responsive layout, fullscreen modal, and pinch/pan viewport state
 * for both VenueExplorerMap and JourneyRouteMap.
 */
export function useMapViewport({ layout = "auto", selectedPrefecture = null, onSelectPrefecture }) {
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);
  const [modalPan, setModalPan] = useState({ x: 0, y: 0 });
  const touchStartRef = useRef(null);
  const touchDistRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateSize = () => setIsSmallScreen(window.innerWidth < 768);
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const activeLayout =
    layout === "portrait" || layout === "landscape"
      ? layout
      : isSmallScreen
      ? "portrait"
      : "landscape";
  const isPortrait = activeLayout === "portrait";

  const getZoneTransform = (zone) => {
    if (!isPortrait) return undefined;
    if (zone === "overseas") {
      return `translate(${OVERSEAS_PORTRAIT_OFFSET.x}, ${OVERSEAS_PORTRAIT_OFFSET.y})`;
    }
    if (zone === "okinawa") {
      return `translate(${OKINAWA_PORTRAIT_OFFSET.x}, ${OKINAWA_PORTRAIT_OFFSET.y})`;
    }
    return `translate(${MAIN_PORTRAIT_OFFSET.x}, ${MAIN_PORTRAIT_OFFSET.y})`;
  };

  useEffect(() => {
    if (!isFullscreen) {
      setModalZoom(1);
      setModalPan({ x: 0, y: 0 });
    }
  }, [isFullscreen]);

  useEffect(() => {
    setModalZoom(1);
    setModalPan({ x: 0, y: 0 });
  }, [selectedPrefecture]);

  useEffect(() => {
    if (isFullscreen && typeof document !== "undefined") {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isFullscreen]);

  useEffect(() => {
    if (!selectedPrefecture || !onSelectPrefecture) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onSelectPrefecture(null);
    };
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [selectedPrefecture, onSelectPrefecture]);

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX - modalPan.x,
        y: e.touches[0].clientY - modalPan.y,
      };
    } else if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 1 && touchStartRef.current && modalZoom > 1) {
      const newX = e.touches[0].clientX - touchStartRef.current.x;
      const newY = e.touches[0].clientY - touchStartRef.current.y;
      const maxPan = 180 * (modalZoom - 1);
      setModalPan({
        x: Math.max(-maxPan, Math.min(maxPan, newX)),
        y: Math.max(-maxPan, Math.min(maxPan, newY)),
      });
    } else if (e.touches.length === 2 && touchDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const factor = dist / touchDistRef.current;
      if (Math.abs(factor - 1) > 0.05) {
        setModalZoom((prev) => Math.min(3.5, Math.max(1, Number((prev * factor).toFixed(2)))));
        touchDistRef.current = dist;
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
    touchDistRef.current = null;
  };

  return {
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
  };
}

/**
 * Shared SVG map canvas rendering ocean graticule, overseas & Okinawa insets,
 * portrait triptych dividers, land micro-shadow, and prefecture polygons.
 */
export function MapBaseSvg({
  viewBox,
  svgClassName,
  inModal = false,
  isPortrait,
  modalZoom = 1,
  modalPan = { x: 0, y: 0 },
  getZoneTransform,
  showGraticule = true,
  selectedPrefecture = null,
  dimUnselected = false,
  hoveredPref = null,
  onHoverPref,
  activeRegionObj = null,
  mapStats,
  resolvePrefTier,
  onSelectPrefecture,
  shouldShowInsetLabel,
  children,
}) {
  const { t } = useI18n();

  return (
    <svg
      viewBox={viewBox}
      width="100%"
      height="auto"
      role="region"
      aria-label={t("venueMap.regionAria")}
      className={svgClassName}
    >
      <g
        data-testid="map-world-layer"
        transform={
          inModal && (modalZoom !== 1 || modalPan.x !== 0 || modalPan.y !== 0)
            ? `translate(${modalPan.x}, ${modalPan.y}) scale(${modalZoom})`
            : undefined
        }
        style={inModal ? { transformOrigin: isPortrait ? "270px 465px" : "400px 280px" } : undefined}
      >
        {showGraticule && !isPortrait ? (
          <g data-testid="ocean-graticule-layer" pointerEvents="none" opacity="0.5">
            {MAP_GRATICULE_PATHS.map((gr) => (
              <g key={gr.id}>
                <path
                  d={gr.d}
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth="0.6"
                  strokeDasharray="2 4"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={gr.lx}
                  y={gr.ly}
                  textAnchor={gr.id.startsWith("lat") ? "end" : "start"}
                  fontFamily="var(--font-mono)"
                  fontSize="7"
                  fill="var(--color-ink)"
                >
                  {gr.label}
                </text>
              </g>
            ))}
          </g>
        ) : null}

        {/* Top-Left Perforated Ticket Stub Inset: Overseas Asia */}
        {(() => {
          const ovBounds = isPortrait ? PORTRAIT_OVERSEAS_INSET_BOUNDS : OVERSEAS_INSET_BOUNDS;
          return (
            <g
              data-testid="overseas-asia-inset"
              role="button"
              tabIndex={0}
              aria-label={t("venueMap.overseasInsetSub")}
              onClick={() => onSelectPrefecture && onSelectPrefecture(OVERSEAS_TARGET_KEY)}
              onKeyDown={(e) =>
                handleKeyActivate(e, () => onSelectPrefecture && onSelectPrefecture(OVERSEAS_TARGET_KEY))
              }
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-band focus:outline-none"
            >
              <rect
                x={ovBounds.x}
                y={ovBounds.y}
                width={ovBounds.width}
                height={ovBounds.height}
                rx="3"
                fill="var(--color-card)"
                stroke="var(--color-ink)"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text
                x={ovBounds.x + 10}
                y={ovBounds.y + 18}
                fontFamily="var(--font-mono)"
                fontSize="10"
                fontWeight="bold"
                fill="var(--color-ink)"
              >
                {t("venueMap.overseasInsetTitle")}
              </text>
              <text
                x={ovBounds.x + 10}
                y={ovBounds.y + 32}
                fontSize="9.5"
                fontWeight="bold"
                fill="var(--color-muted)"
              >
                {t("venueMap.overseasInsetSub")}
              </text>
            </g>
          );
        })()}

        {/* Triptych Divider 1: Overseas -> Japan Mainland (Portrait only) */}
        {isPortrait && (!selectedPrefecture || inModal) && (
          <g data-testid="triptych-divider-overseas" pointerEvents="none">
            <line
              x1="16"
              y1="245"
              x2="524"
              y2="245"
              stroke="var(--color-ink)"
              strokeWidth="1.2"
              strokeDasharray="6 4"
              opacity="0.45"
            />
            <rect
              x="140"
              y="235"
              width="260"
              height="20"
              rx="2"
              fill="var(--color-card)"
              stroke="var(--color-ink)"
              strokeWidth="0.8"
            />
            <text
              x="270"
              y="249"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9"
              fontWeight="bold"
              fill="var(--color-ink)"
              letterSpacing="0.08em"
            >
              ✂ ── {t("venueMap.japanMainlandTitle")} ── ✂
            </text>
          </g>
        )}

        {/* Bottom-Right Perforated Ticket Stub Inset: Okinawa */}
        {(() => {
          const okBounds = isPortrait ? PORTRAIT_OKINAWA_INSET_BOUNDS : OKINAWA_INSET_BOUNDS;
          return (
            <g data-testid="okinawa-inset">
              <rect
                x={okBounds.x}
                y={okBounds.y}
                width={okBounds.width}
                height={okBounds.height}
                rx="3"
                fill="var(--color-card)"
                stroke="var(--color-ink)"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />
              <text
                x={okBounds.x + 10}
                y={okBounds.y + 18}
                fontFamily="var(--font-mono)"
                fontSize="10"
                fontWeight="bold"
                fill="var(--color-ink)"
              >
                {t("venueMap.okinawaInsetTitle")}
              </text>
            </g>
          );
        })()}

        {/* Triptych Divider 2: Japan Mainland -> Okinawa (Portrait only) */}
        {isPortrait && (!selectedPrefecture || inModal) && (
          <g data-testid="triptych-divider-okinawa" pointerEvents="none">
            <line
              x1="16"
              y1="835"
              x2="524"
              y2="835"
              stroke="var(--color-ink)"
              strokeWidth="1.2"
              strokeDasharray="6 4"
              opacity="0.45"
            />
            <rect
              x="160"
              y="825"
              width="220"
              height="20"
              rx="2"
              fill="var(--color-card)"
              stroke="var(--color-ink)"
              strokeWidth="0.8"
            />
            <text
              x="270"
              y="839"
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize="9"
              fontWeight="bold"
              fill="var(--color-ink)"
              letterSpacing="0.08em"
            >
              ✂ ── {t("venueMap.okinawaInsetTitle")} ── ✂
            </text>
          </g>
        )}

        {/* Land Offset Micro-Shadow */}
        <g data-testid="land-shadow-layer" pointerEvents="none" opacity="0.12" transform="translate(1.2, 1.4)">
          {PREFECTURE_PATHS.map((geo) => (
            <path
              key={`shadow-${geo.prefecture}`}
              d={geo.path}
              fill="var(--color-ink)"
              transform={isPortrait ? getZoneTransform(geo.zone) : undefined}
            />
          ))}
        </g>

        {/* Prefecture & Overseas Country Polygons */}
        <g data-testid="prefecture-layer">
          {PREFECTURE_PATHS.map((geo) => {
            const stat = mapStats.byPrefecture[geo.prefecture] || {
              showCount: 0,
              activeVenueCount: 0,
              tier: "unvisited",
              isSaninSanctuary: false,
            };
            const isSelected =
              selectedPrefecture === geo.prefecture ||
              (selectedPrefecture === OVERSEAS_TARGET_KEY && geo.zone === "overseas");
            const locPref = t(`prefectures.${geo.prefecture}`, geo.prefecture);
            const isDimmed = Boolean(selectedPrefecture) && !isSelected && dimUnselected;

            const effectiveTier = resolvePrefTier ? resolvePrefTier(geo, stat) : stat.tier;

            const isHovered =
              hoveredPref === geo.prefecture ||
              (hoveredPref === OVERSEAS_TARGET_KEY && geo.zone === "overseas");
            const isRegionHighlighted = Boolean(
              activeRegionObj && activeRegionObj.prefectures.includes(geo.prefecture)
            );

            const fillToken = isHovered
              ? "var(--color-band)"
              : effectiveTier === "unvisited"
              ? "var(--color-paper)"
              : isRegionHighlighted
              ? "var(--color-tape)"
              : effectiveTier === "sanctuary_or_hub"
              ? "var(--color-band)"
              : "var(--color-tape-soft)";

            const strokeToken =
              isHovered || isRegionHighlighted
                ? "var(--color-ink)"
                : effectiveTier === "unvisited"
                ? "var(--color-muted)"
                : "var(--color-ink)";

            const strokeWidth =
              isHovered || isSelected
                ? "2.2"
                : isRegionHighlighted
                ? "1.8"
                : effectiveTier === "unvisited"
                ? "0.9"
                : "1";

            const ariaLabel =
              effectiveTier !== "unvisited"
                ? t("venueMap.prefAriaVisited", null, {
                    pref: locPref,
                    venues: stat.activeVenueCount || stat.venueCount,
                    shows: stat.showCount,
                  })
                : t("venueMap.prefAriaUnvisited", null, {
                    pref: locPref,
                  });

            const isClickable = effectiveTier !== "unvisited" && Boolean(onSelectPrefecture);

            return (
              <g
                key={geo.prefecture}
                data-pref={geo.prefecture}
                data-tier={effectiveTier}
                role={isClickable ? "button" : undefined}
                tabIndex={isClickable ? 0 : undefined}
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                transform={isPortrait ? getZoneTransform(geo.zone) : undefined}
                onClick={() => {
                  if (isClickable) onSelectPrefecture(geo.prefecture);
                }}
                onKeyDown={(e) => {
                  if (isClickable) {
                    handleKeyActivate(e, () => onSelectPrefecture(geo.prefecture));
                  }
                }}
                className={!isClickable ? "cursor-default focus:outline-none" : "cursor-pointer focus-visible:outline-2 focus-visible:outline-band focus:outline-none"}
                opacity={isDimmed ? 0.28 : 1}
                data-dimmed={isDimmed ? "true" : undefined}
                onMouseEnter={() => onHoverPref?.(geo.prefecture)}
                onMouseLeave={() => onHoverPref?.(null)}
                onFocus={() => onHoverPref?.(geo.prefecture)}
                onBlur={() => onHoverPref?.(null)}
              >
                <path
                  d={geo.path}
                  fill={fillToken}
                  stroke={strokeToken}
                  strokeWidth={strokeWidth}
                  strokeDasharray={effectiveTier === "unvisited" && !isHovered ? "3 2" : undefined}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </g>

        {/* Inset Side Labels */}
        <g data-testid="map-inset-labels" pointerEvents="none">
          {PREFECTURE_PATHS.filter((g) => g.zone !== "main").map((geo) => {
            const st = mapStats.byPrefecture[geo.prefecture];
            if (!st || st.showCount <= 0) return null;
            if (shouldShowInsetLabel && !shouldShowInsetLabel(geo)) return null;
            const lx = geo.zone === "okinawa" ? geo.cx + 18 : geo.cx + 20;
            return (
              <g
                key={`inset-label-${geo.prefecture}`}
                transform={isPortrait ? getZoneTransform(geo.zone) : undefined}
              >
                <text
                  x={lx}
                  y={geo.cy + 3}
                  fontFamily="var(--font-mono)"
                  fontSize="8.5"
                  fontWeight="bold"
                  fill="var(--color-ink)"
                >
                  {t(`prefectures.${geo.prefecture}`, geo.prefecture)} {st.showCount}
                </text>
              </g>
            );
          })}
        </g>

        {children}
      </g>
    </svg>
  );
}

/**
 * Shared fullscreen interactive map modal shell with zoom/pan controls.
 */
export function MapFullscreenModal({
  title,
  badgeText = null,
  showBackButton = false,
  onBack,
  onClose,
  compactFrame = false,
  modalZoom,
  setModalZoom,
  setModalPan,
  handleTouchStart,
  handleTouchMove,
  handleTouchEnd,
  mapSvg,
  children,
}) {
  const { t } = useI18n();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("venueMap.fullscreenAria")}
      data-testid="map-fullscreen-modal"
      className="fixed inset-0 z-50 flex flex-col bg-paper p-3 sm:p-5 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-ink/20 pb-2.5 mb-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate font-mono text-[13px] sm:text-[14px] font-black text-ink">
            {title}
          </span>
          {badgeText && (
            <span className="shrink-0 rounded-[3px] bg-band px-2 py-0.5 font-mono text-[11px] font-bold text-band-ink border border-ink/30">
              {badgeText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showBackButton && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-[3px] border border-ink/40 bg-card px-2.5 py-1 font-mono text-[11px] font-bold text-ink hover:bg-band hover:text-band-ink cursor-pointer transition-colors"
            >
              {t("venueMap.backToNational")}
            </button>
          )}
          <button
            type="button"
            data-testid="map-fullscreen-close"
            onClick={onClose}
            aria-label={t("venueMap.fullscreenCloseAria")}
            className="rounded-[3px] border-[1.5px] border-ink bg-card px-3 py-1 font-mono text-[11px] sm:text-[12px] font-extrabold text-ink hover:bg-request hover:text-request-ink cursor-pointer transition-colors shadow-2xs"
          >
            {t("venueMap.fullscreenClose")}
          </button>
        </div>
      </div>

      <div
        className={`relative rounded-[3px] border-[1.5px] border-ink bg-paper shadow-xs overflow-hidden flex items-center justify-center transition-all ${
          compactFrame ? "h-[50vh] sm:h-[55vh] shrink-0" : "flex-1 min-h-0"
        }`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {mapSvg}

        <div className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            data-testid="modal-zoom-in"
            onClick={() => setModalZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
            aria-label="Zoom in"
            className="h-8 w-8 rounded-[3px] border-[1.5px] border-ink bg-card font-mono text-[16px] font-black text-ink hover:bg-band hover:text-band-ink flex items-center justify-center cursor-pointer shadow-2xs transition-colors"
          >
            +
          </button>
          <button
            type="button"
            data-testid="modal-zoom-out"
            onClick={() => {
              setModalZoom((z) => {
                const next = Math.max(1, Number((z - 0.5).toFixed(1)));
                if (next === 1) setModalPan({ x: 0, y: 0 });
                return next;
              });
            }}
            aria-label="Zoom out"
            className="h-8 w-8 rounded-[3px] border-[1.5px] border-ink bg-card font-mono text-[16px] font-black text-ink hover:bg-band hover:text-band-ink flex items-center justify-center cursor-pointer shadow-2xs transition-colors"
          >
            -
          </button>
          {modalZoom > 1 && (
            <button
              type="button"
              data-testid="modal-zoom-reset"
              onClick={() => {
                setModalZoom(1);
                setModalPan({ x: 0, y: 0 });
              }}
              aria-label="Reset zoom"
              className="h-8 w-8 rounded-[3px] border-[1.5px] border-ink bg-band font-mono text-[11px] font-black text-band-ink hover:bg-card hover:text-ink flex items-center justify-center cursor-pointer shadow-2xs transition-colors"
            >
              ↺
            </button>
          )}
        </div>
      </div>

      {children}
    </div>
  );
}
