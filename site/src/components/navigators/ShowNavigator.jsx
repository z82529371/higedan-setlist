import { useState, useMemo } from "react";
import { PaginationPills, PAGE_SIZE } from "./PaginationPills.jsx";
import { PERFORMANCE_CATEGORIES } from "../../lib/constants.js";
import { unitEarliest, shortUnitTitle, defaultShowId, formatShowPlace, getUnitTypeLabel, isUpcomingShow } from "../../lib/domain.js";
import { useI18n } from "../../lib/i18n.jsx";
import { useTicketBook } from "../../lib/ticket-book.js";
import {
  FilterIcon,
  CalendarIcon,
  StageIcon,
  TicketIcon,
  ScrollIcon,
} from "../common/ArchivalIcons.jsx";

export function ShowNavigator({
  isDrawer = false,
  draftState,
  setDraftState,
  showSubMode = "show",
  selCategory,
  selYear,
  setSelYear,
  selUnitId,
  selShow,
  unitPage = 0,
  setUnitPage,
  showPage = 0,
  setShowPage,
  unitsByCategory,
  categoryStats,
  availableYears,
  yearStats,
  filteredUnits,
  pagedUnits,
  current,
  unitData,
  handleCategoryClick,
  handleSelectUnit,
  handleSelectShow,
  handleSelectTourMode,
  allUnits = [],
  storage,
  onOpenCalendar,
}) {
    const { t } = useI18n();
    const { payload: ticketPayload } = useTicketBook({ storage });
    const attendedMap = ticketPayload?.attendedShows || {};
    const [localQuery, setLocalQuery] = useState("");
    const [setlistFilter, setSetlistFilter] = useState("all"); // "all" | "withSetlist" | "stubsOnly"

    const curCategory = isDrawer && draftState ? draftState.category : selCategory;
    const curYear = isDrawer && draftState ? draftState.year : selYear;
    const curUnitId = isDrawer && draftState ? draftState.unitId : selUnitId;
    const curShowId = isDrawer && draftState ? draftState.showId : selShow;
    const curUnitPage = (isDrawer && draftState ? draftState.unitPage : unitPage) || 0;
    const curShowPage = (isDrawer && draftState ? draftState.showPage : showPage) || 0;

    const effectiveAllUnits = useMemo(() => {
      if (allUnits && allUnits.length > 0) return allUnits;
      return Object.values(unitsByCategory || {}).flat();
    }, [allUnits, unitsByCategory]);

    const curUnits = useMemo(() => {
      if (curCategory === "ALL") return effectiveAllUnits;
      return unitsByCategory[curCategory] || [];
    }, [curCategory, effectiveAllUnits, unitsByCategory]);

    const curYearStats = useMemo(() => {
      const map = new Map();
      for (const u of curUnits) {
        const y = unitEarliest(u).split("-")[0];
        if (y && y !== "9999") {
          const prev = map.get(y) || { shows: 0, units: 0 };
          prev.shows += u.shows?.length || 0;
          prev.units += 1;
          map.set(y, prev);
        }
      }
      return map;
    }, [curUnits]);

    const dAvailableYears = isDrawer && draftState
      ? Array.from(curYearStats.keys()).sort((a, b) => b.localeCompare(a))
      : availableYears;

    const dFilteredUnits = isDrawer && draftState
      ? curUnits.filter((u) => unitEarliest(u).split("-")[0] === curYear)
      : filteredUnits;

    const dPagedUnits = isDrawer && draftState
      ? (() => {
          const pageCount = Math.ceil(dFilteredUnits.length / PAGE_SIZE);
          const safePage = Math.min(curUnitPage, Math.max(0, pageCount - 1));
          return dFilteredUnits.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
        })()
      : pagedUnits;

    const dCurrentUnitData = isDrawer && draftState
      ? unitData.get(curUnitId)
      : current;

    const dCurrentShowsAll = dCurrentUnitData?.shows || [];
    const hasPlayableShows = dCurrentShowsAll.some(
      (s) => (dCurrentUnitData?.full?.get(s.id) || []).some((i) => i.songId || i.title)
    );
    const hasEmptyShows = dCurrentShowsAll.some(
      (s) => !(dCurrentUnitData?.full?.get(s.id) || []).some((i) => i.songId || i.title)
    );
    const dCurrentShows =
      setlistFilter === "withSetlist" && hasPlayableShows
        ? dCurrentShowsAll.filter((s) =>
            (dCurrentUnitData?.full?.get(s.id) || []).some((i) => i.songId || i.title)
          )
        : setlistFilter === "stubsOnly" && hasEmptyShows
        ? dCurrentShowsAll.filter(
            (s) => !(dCurrentUnitData?.full?.get(s.id) || []).some((i) => i.songId || i.title)
          )
        : dCurrentShowsAll;
    const showPageCount = Math.ceil(dCurrentShows.length / PAGE_SIZE);
    const safeShowPage = Math.min(curShowPage, Math.max(0, showPageCount - 1));
    const dPagedShows = dCurrentShows.slice(
      safeShowPage * PAGE_SIZE,
      (safeShowPage + 1) * PAGE_SIZE
    );

    // Instant omnibox search query matching
    const query = localQuery.trim().toLowerCase();
    const isSearching = query.length > 0;

    const matchingUnits = useMemo(() => {
      if (!isSearching) return [];
      return effectiveAllUnits.filter((u) => {
        const title = (u.title || "").toLowerCase();
        const sub = (u.subtitle || "").toLowerCase();
        const id = (u.id || "").toLowerCase();
        if (title.includes(query) || sub.includes(query) || id.includes(query)) return true;

        const y = unitEarliest(u).split("-")[0];
        if (y.includes(query)) return true;

        if (u.shows && u.shows.some((s) => {
          const place = (s.place || "").toLowerCase();
          const pref = (s.prefecture || "").toLowerCase();
          const city = (s.city || "").toLowerCase();
          return place.includes(query) || pref.includes(query) || city.includes(query);
        })) {
          return true;
        }
        return false;
      });
    }, [isSearching, query, effectiveAllUnits]);

    return (
      <div
        className={`relative rounded-[3px] border-[1.5px] border-ink bg-card p-4 sm:p-5 shadow-sm space-y-4 ${
          isDrawer ? "border-0 shadow-none p-0 sm:p-0" : ""
        }`}
      >
        {/* Step 0: 即時巡演 / 活動 / 場館智慧搜尋框 + 日曆檢視入口 */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              data-testid="show-search-input"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && localQuery) {
                  e.stopPropagation();
                  setLocalQuery("");
                }
              }}
              placeholder={t("showNav.searchPlaceholder", "搜尋巡演、活動或場館，如 Rejoice, 武道館...")}
              className="w-full text-xs pl-3 pr-8 py-1.5 rounded-[3px] border border-line-soft bg-paper text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery("")}
                className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[28px] min-h-[28px] text-muted hover:text-ink text-xs font-bold cursor-pointer"
                aria-label="clear"
              >
                ✕
              </button>
            )}
          </div>
          {onOpenCalendar && (
            <button
              type="button"
              data-testid="show-nav-calendar-btn"
              onClick={onOpenCalendar}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-[3px] border border-ink/30 bg-paper px-2.5 py-1.5 font-mono text-[11px] font-bold text-ink hover:bg-tape-tint hover:border-ink transition-colors cursor-pointer touch-stamp"
              title={t("calendar.openTitle", "以日曆依年份與月份瀏覽歷史演出")}
            >
              <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{t("calendar.openButton", "日曆檢視")}</span>
            </button>
          )}
        </div>

        {isSearching ? (
          /* 即時搜尋匹配結果卡片清單 */
          <div className="space-y-2 pt-1 border-t border-line-soft">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted">
              <span aria-live="polite">
                {t("showNav.matchingUnitsCount", null, { count: matchingUnits.length })}
              </span>
              <button
                type="button"
                onClick={() => setLocalQuery("")}
                className="text-[11px] font-mono text-ink/70 hover:text-ink cursor-pointer underline"
              >
                {t("common.clear", "清除搜尋")}
              </button>
            </div>

            {matchingUnits.length === 0 ? (
              <div className="py-4 text-center text-xs text-muted font-mono space-y-2">
                <div>{t("showNav.emptySearchResult", "查無符合條件的巡演或活動")}</div>
                <button
                  type="button"
                  onClick={() => setLocalQuery("")}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-ink/30 bg-paper px-2.5 py-1 text-[11px] font-bold text-ink hover:bg-tape-tint cursor-pointer"
                >
                  {t("common.clear", "清除搜尋")}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 sm:gap-2 max-h-[280px] overflow-y-auto pr-1">
                {matchingUnits.map((u) => {
                  const isCur = u.id === curUnitId;
                  const yr = unitEarliest(u).split("-")[0];
                  const type = getUnitTypeLabel(u);
                  const showCnt = (u.shows || []).length;
                  const uData = unitData?.get(u.id);
                  const hasSongs = (uData?.songShows?.size ?? 0) > 0;

                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        const targetShowId = defaultShowId(u);
                        const isTour = !!u.templateSetlist;
                        if (isDrawer && draftState) {
                          setDraftState((prev) => ({
                            ...prev,
                            unitId: u.id,
                            showId: targetShowId,
                            showSubMode: isTour ? "tour" : "show",
                            showPage: 0,
                          }));
                        } else {
                          handleSelectUnit(u.id);
                        }
                      }}
                      className={`rounded-[3px] px-3.5 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                        isCur
                          ? "bg-band text-band-ink font-bold shadow-xs border border-ink/40"
                          : hasSongs
                          ? "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                          : "bg-paper/70 text-muted border border-dashed border-line hover:bg-tape-tint/40 hover:border-ink/60 hover:text-ink"
                      }`}
                    >
                      <span className="truncate max-w-[260px] sm:max-w-none">
                        {shortUnitTitle(u)}
                      </span>
                      <span className="font-mono text-[10px] opacity-75 tabular-nums">
                        [{yr} · {t(`categories.${type}`, type)}] ({showCnt}{t("navigators.showsUnit", "場")})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Step 1: 演出分類 */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
                  <FilterIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("navigators.selectCategory", "選擇演出類型")}</span>
                </span>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {categoryStats[curCategory]?.shows || 0} {t("navigators.showsCountUnit", "場演出")}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {PERFORMANCE_CATEGORIES.map((cat) => {
                  const isCur = curCategory === cat;
                  const stat = categoryStats[cat] || { units: 0, shows: 0 };
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        if (isDrawer && draftState) {
                          const units = unitsByCategory[cat] || [];
                          const years = Array.from(
                            new Set(units.map((u) => unitEarliest(u).split("-")[0]))
                          ).sort().reverse();
                          const nextYear = years.includes(draftState.year) ? draftState.year : (years[0] || "2024");
                          const nextUnits = units.filter((u) => unitEarliest(u).split("-")[0] === nextYear);
                          const nextUnit = nextUnits.find((u) => u.id === draftState.unitId) || nextUnits[0] || units[0];
                          const nextShowId = nextUnit ? defaultShowId(nextUnit) : "";
                          setDraftState((prev) => ({
                            ...prev,
                            category: cat,
                            year: nextYear,
                            unitId: nextUnit?.id || "",
                            showId: nextShowId,
                            unitPage: 0,
                            showPage: 0,
                          }));
                        } else {
                          handleCategoryClick(cat);
                        }
                      }}
                      className={`shrink-0 rounded-[3px] px-3 py-1 text-[12px] sm:text-[13px] font-semibold transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                        isCur
                          ? "bg-tape-tint text-ink font-bold border border-ink shadow-2xs"
                          : "bg-transparent text-ink/85 border border-line-soft hover:border-ink hover:text-ink"
                      }`}
                    >
                      <span>{t(`categories.${cat}`, cat)}</span>
                      <span className="font-mono text-[11px] opacity-75 tabular-nums">
                        ({stat.shows}{t("navigators.showsUnit", "場")})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

        {/* Step 2: 演出年份 */}
        <div className="pt-2 border-t border-line-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
              <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t("navigators.selectYear", "選擇演出年份")}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {dAvailableYears.map((yr) => {
              const isCur = curYear === yr;
              const statsSource = isDrawer && draftState ? curYearStats : (yearStats || curYearStats);
              const count = statsSource?.get(yr)?.shows || 0;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    if (isDrawer && draftState) {
                      const units = (unitsByCategory[curCategory] || []).filter(
                        (u) => unitEarliest(u).split("-")[0] === yr
                      );
                      const nextUnit = units.find((u) => u.id === draftState.unitId) || units[0];
                      const nextShowId = nextUnit ? defaultShowId(nextUnit) : "";
                      setDraftState((prev) => ({
                        ...prev,
                        year: yr,
                        unitId: nextUnit?.id || "",
                        showId: nextShowId,
                        unitPage: 0,
                        showPage: 0,
                      }));
                    } else {
                      setSelYear(yr);
                      setUnitPage(0);
                    }
                  }}
                  className={`shrink-0 rounded-[3px] px-2.5 py-1 text-[12px] sm:text-[13px] font-mono font-semibold transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                    isCur
                      ? "bg-tape-tint text-ink font-bold border border-ink shadow-2xs"
                      : "bg-transparent text-ink/85 border border-line-soft hover:border-ink hover:text-ink"
                  }`}
                >
                  <span>{yr}</span>
                  <span className="text-[11px] opacity-75 tabular-nums">
                    ({count}{t("navigators.showsUnit", "場")})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: 選擇活動 / 巡演 (十個十個顯示) */}
        <div className="pt-2 border-t border-line-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
              <StageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t("navigators.selectUnit", "選擇活動／巡演")}</span>
            </span>
            <span className="font-mono text-[11px] text-muted tabular-nums">
              {curYear} · {dFilteredUnits.length}
            </span>
          </div>
          <PaginationPills
            total={dFilteredUnits.length}
            pageSize={PAGE_SIZE}
            page={curUnitPage}
            onPageChange={(p) => {
              if (isDrawer && draftState) {
                setDraftState((prev) => ({ ...prev, unitPage: p }));
              } else {
                setUnitPage(p);
              }
            }}
          />
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {dPagedUnits.map((u) => {
              const isCur = u.id === curUnitId;
              const showCnt = (u.shows ?? []).length;
              const uData = unitData.get(u.id);
              const hasSongs = (uData?.songShows?.size ?? 0) > 0;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    if (isDrawer && draftState) {
                      const targetShowId = defaultShowId(u);
                      const isTour = !!u.templateSetlist;
                      setDraftState((prev) => ({
                        ...prev,
                        unitId: u.id,
                        showId: targetShowId,
                        showSubMode: isTour ? "tour" : "show",
                        showPage: 0,
                      }));
                    } else {
                      handleSelectUnit(u.id);
                    }
                  }}
                  className={`rounded-[3px] px-3.5 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                    isCur
                      ? "bg-band text-band-ink font-bold shadow-xs border border-ink/40"
                      : hasSongs
                      ? "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                      : "bg-paper/70 text-muted border border-dashed border-line hover:bg-tape-tint/40 hover:border-ink/60 hover:text-ink"
                  }`}
                >
                  <span className="truncate max-w-[280px] sm:max-w-none">
                    {shortUnitTitle(u)}
                  </span>
                  {showCnt > 1 ? (
                    <span className="font-mono text-[11px] opacity-80 tabular-nums">
                      ({showCnt}{t("navigators.showsUnit", "場")}
                      {!hasSongs
                        ? "·" +
                          (u.shows?.every((sh) => isUpcomingShow(sh, undefined, u))
                            ? t("showExtra.upcomingBadge", "尚未演出")
                            : t("navigators.noSetlist", "無歌單"))
                        : ""}
                      )
                    </span>
                  ) : !hasSongs ? (
                    <span className="font-mono text-[11px] opacity-80 tabular-nums">
                      (
                      {u.shows?.every((sh) => isUpcomingShow(sh, undefined, u))
                        ? t("showExtra.upcomingBadge", "尚未演出")
                        : t("navigators.noSetlist", "無歌單")}
                      )
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
        </>
        )}

        {/* Step 4: 切換場次日期 (十個十個顯示，單發 1 場直接隱藏) */}
        {dCurrentUnitData?.shows && dCurrentUnitData.shows.length > 1 && (
          <div className="pt-2 border-t border-line-soft">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
                <TicketIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{t("navigators.selectShow", "切換場次日期")}</span>
              </span>
              <div className="flex items-center gap-2.5">
                {hasPlayableShows && hasEmptyShows && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setSetlistFilter((v) => (v === "withSetlist" ? "all" : "withSetlist"));
                        if (isDrawer && draftState) {
                          setDraftState((prev) => ({ ...prev, showPage: 0 }));
                        } else if (setShowPage) {
                          setShowPage(0);
                        }
                      }}
                      aria-pressed={setlistFilter === "withSetlist"}
                      className={`rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold border transition-colors cursor-pointer ${
                        setlistFilter === "withSetlist"
                          ? "bg-tape-tint text-ink border-ink"
                          : "bg-paper text-muted border-line-soft hover:text-ink hover:border-ink/60"
                      }`}
                    >
                      {setlistFilter === "withSetlist" ? "✓ " : ""}{t("navigators.onlyWithSetlist", "僅顯示有歌單")}
                    </button>
                    <button
                      type="button"
                      data-testid="show-nav-stubs-filter"
                      onClick={() => {
                        setSetlistFilter((v) => (v === "stubsOnly" ? "all" : "stubsOnly"));
                        if (isDrawer && draftState) {
                          setDraftState((prev) => ({ ...prev, showPage: 0 }));
                        } else if (setShowPage) {
                          setShowPage(0);
                        }
                      }}
                      aria-pressed={setlistFilter === "stubsOnly"}
                      className={`rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold border transition-colors cursor-pointer ${
                        setlistFilter === "stubsOnly"
                          ? "bg-tape-tint text-ink border-ink"
                          : "bg-paper text-muted border-line-soft hover:text-ink hover:border-ink/60"
                      }`}
                    >
                      {setlistFilter === "stubsOnly" ? "✓ " : ""}{t("navigators.onlyStubShows", "待補齊歌單")}
                    </button>
                  </>
                )}
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {dCurrentShows.length} {t("navigators.showsCountUnit", "場演出")}
                </span>
              </div>
            </div>
            <PaginationPills
              total={dCurrentShows.length}
              pageSize={PAGE_SIZE}
              page={curShowPage}
              onPageChange={(p) => {
                if (isDrawer && draftState) {
                  setDraftState((prev) => ({ ...prev, showPage: p }));
                } else {
                  setShowPage(p);
                }
              }}
            />
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {dCurrentUnitData?.isTour && (
                <button
                  type="button"
                  onClick={() => {
                    if (isDrawer && draftState) {
                      setDraftState((prev) => ({
                        ...prev,
                        showSubMode: "tour",
                      }));
                    } else if (handleSelectTourMode) {
                      handleSelectTourMode();
                    }
                  }}
                  className={`rounded-[3px] px-3.5 py-1.5 text-[12px] font-bold font-mono transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                    (isDrawer && draftState ? draftState.showSubMode === "tour" : showSubMode === "tour")
                      ? "bg-band text-band-ink font-bold shadow-xs border border-ink/40"
                      : "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                  }`}
                  title={t("navigators.tourOverviewTitle", "查看此巡演的定番歌單與出賽統計")}
                >
                  <ScrollIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("navigators.tourOverview", "巡演總覽")}</span>
                </button>
              )}
              {dPagedShows.map((s) => {
                const isCur =
                  s.id === curShowId &&
                  (isDrawer && draftState
                    ? draftState.showSubMode !== "tour"
                    : showSubMode !== "tour");
                const songCnt = (dCurrentUnitData.full?.get(s.id) || []).filter(
                  (i) => i.songId || i.title
                ).length;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (isDrawer && draftState) {
                        setDraftState((prev) => ({
                          ...prev,
                          showId: s.id,
                          showSubMode: "show",
                        }));
                      } else {
                        handleSelectShow(s.id);
                      }
                    }}
                    className={`rounded-[3px] px-3 py-1.5 text-[12px] font-medium transition-colors motion-reduce:transition-none cursor-pointer inline-flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-band focus-visible:outline-none ${
                      isCur
                        ? "bg-band text-band-ink font-bold shadow-xs border border-ink/40"
                        : songCnt > 0
                        ? "bg-paper text-ink border border-line-soft hover:bg-tape-tint/50 hover:border-ink/60"
                        : "bg-paper/70 text-muted border border-dashed border-line hover:bg-tape-tint/40 hover:border-ink/60 hover:text-ink"
                    }`}
                  >
                    <span className="font-mono tabular-nums">
                      {s.date.slice(5)}
                    </span>
                    <span className="font-bold">
                      {formatShowPlace(s, t)}
                    </span>
                    <span className="font-mono text-[10px] opacity-75 tabular-nums">
                      {songCnt > 0
                        ? `${songCnt}${t("navigators.songsUnit", "首")}`
                        : isUpcomingShow(s, undefined, dCurrentUnitData?.unit)
                        ? t("showExtra.upcomingBadge", "尚未演出")
                        : t("navigators.noSetlist", "無歌單")}
                    </span>
                    {attendedMap[s.id] && (
                      <span
                        data-testid={`show-nav-attended-badge-${s.id}`}
                        className="inline-flex items-center justify-center rounded-full bg-tape text-band-ink font-bold text-[9px] w-3.5 h-3.5 border border-ink/40 tabular-nums shadow-2xs shrink-0 select-none"
                        title={t("ticketBook.attended", "已參加")}
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
}
