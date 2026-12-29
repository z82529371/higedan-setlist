import { useState, useEffect, useMemo, useRef } from "react";
import {
  allUnits,
  defaultShowId,
  getUnitTypeLabel,
  unitEarliest,
  getSongAlbum,
  songTitle,
  shortUnitTitle,
  formatShowPlace,
} from "../lib/domain.js";
import { routeHash } from "../lib/routes.js";
import { resolveRoute } from "../lib/route-resolver.js";
import { useI18n, DEFAULT_LOCALE } from "../lib/i18n.jsx";

export function useArchiveRoute({
  unitData,
  allUsedSongs,
  allSongs,
  allVenues,
  unitIdByShowId,
  filterState,
  initialDraftState = null,
}) {
  const { t, locale } = useI18n();
  const routeIndexes = { unitData, allUsedSongs, allSongs, allVenues, unitIdByShowId };

  const appendLang = (h) => {
    if (!h || !locale || locale === DEFAULT_LOCALE) return h;
    const [path, qs] = h.split("?");
    const params = new URLSearchParams(qs || "");
    if (!params.has("lang")) {
      params.set("lang", locale);
    }
    const newQs = params.toString();
    return newQs ? `${path}?${newQs}` : path;
  };
  const {
    selCategory,
    setSelCategory,
    selYear,
    setSelYear,
    unitPage,
    setUnitPage,
    showPage,
    setShowPage,
    songSortMode,
    setSongSortMode,
    selAlbum,
    setSelAlbum,
    songPage,
    setSongPage,
    venueSortMode,
    setVenueSortMode,
    selRegion,
    setSelRegion,
    venuePage,
    setVenuePage,
  } = filterState;

  const initialSelection = () => {
    const fallback = {
      viewMode: "landing",
      tab: "show",
      showSubMode: allUnits[0]?.templateSetlist ? "tour" : "show",
      venueSubMode: "venues",
      selMapPrefecture: null,
      selUnitId: allUnits[0]?.id ?? null,
      selSong: allUsedSongs[0]?.id ?? null,
      selVenue: allVenues[0]?.name ?? null,
      selShow: defaultShowId(allUnits[0]),
    };
    const resolved = resolveRoute(
      window.location.hash,
      window.location.pathname,
      routeIndexes
    );
    const initialCategory = resolved.unit ? getUnitTypeLabel(resolved.unit) : null;
    const initialYear = resolved.unit ? unitEarliest(resolved.unit).split("-")[0] : null;
    const initialAlbum = resolved.songObj ? getSongAlbum(resolved.songObj) : null;
    return {
      ...fallback,
      viewMode: resolved.viewMode,
      ...(resolved.tab ? { tab: resolved.tab } : {}),
      ...(resolved.showSubMode ? { showSubMode: resolved.showSubMode } : {}),
      ...(resolved.venueSubMode ? { venueSubMode: resolved.venueSubMode } : {}),
      ...(resolved.venueSortMode ? { venueSortMode: resolved.venueSortMode } : {}),
      ...(initialCategory ? { selCategory: initialCategory } : {}),
      ...(initialYear && initialYear !== "9999" ? { selYear: initialYear } : {}),
      ...(initialAlbum ? { selAlbum: initialAlbum } : {}),
      ...(resolved.selMapPrefecture !== undefined
        ? { selMapPrefecture: resolved.selMapPrefecture }
        : {}),
      ...(resolved.selUnitId ? { selUnitId: resolved.selUnitId } : {}),
      ...(resolved.selSong ? { selSong: resolved.selSong } : {}),
      ...(resolved.selVenue ? { selVenue: resolved.selVenue } : {}),
      ...(resolved.selShow ? { selShow: resolved.selShow } : {}),
    };
  };

  const [initial] = useState(initialSelection);
  const [viewMode, setViewMode] = useState(initial.viewMode);
  const [ticketFilter, setTicketFilter] = useState({ songId: null, keyword: "" });

  useEffect(() => {
    if (initial.venueSortMode) setVenueSortMode(initial.venueSortMode);
    if (initial.selCategory) setSelCategory(initial.selCategory);
    if (initial.selYear) setSelYear(initial.selYear);
    if (initial.selAlbum) setSelAlbum(initial.selAlbum);
  }, []);

  const [selUnitId, setSelUnitId] = useState(initial.selUnitId);
  const [tab, setTab] = useState(initial.tab);
  const [showSubMode, setShowSubMode] = useState(initial.showSubMode || "show");
  const [venueSubMode, setVenueSubMode] = useState(initial.venueSubMode || "venues");
  const [selMapPrefecture, setSelMapPrefecture] = useState(initial.selMapPrefecture ?? null);
  const [selMapCity, setSelMapCity] = useState(null);
  const [selSong, setSelSong] = useState(initial.selSong);
  const [selVenue, setSelVenue] = useState(initial.selVenue);
  const [selShow, setSelShow] = useState(initial.selShow);
  const [q, setQ] = useState("");

  // Desktop Collapsible Navigator state (persisted in localStorage)
  const [isDesktopNavOpen, setIsDesktopNavOpen] = useState(() => {
    if (typeof window !== "undefined") {
      const resolved = resolveRoute(
        window.location?.hash,
        window.location?.pathname,
        routeIndexes
      );
      if (resolved.openDesktopNav) return true;
    }
    try {
      const saved = localStorage.getItem("hg_desktop_nav_open");
      if (saved !== null) return saved === "true";
    } catch {
      // fallback
    }
    return false;
  });

  const toggleDesktopNav = () => {
    setIsDesktopNavOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("hg_desktop_nav_open", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Mobile Filter Bottom Sheet state & Staged Draft State
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [draftState, setDraftState] = useState(initialDraftState);

  const openFilterDrawer = () => {
    setDraftState({
      tab: tab,
      category: selCategory,
      year: selYear,
      unitId: selUnitId,
      showId: selShow,
      showSubMode: showSubMode,
      unitPage: unitPage,
      showPage: showPage,
      songSortMode: songSortMode,
      album: selAlbum,
      songId: selSong,
      songPage: songPage,
      venueSortMode: venueSortMode,
      region: selRegion,
      venueName: selVenue,
      venuePage: venuePage,
    });
    setIsFilterDrawerOpen(true);
  };

  const handleCancelDrawer = () => {
    setIsFilterDrawerOpen(false);
    setDraftState(null);
  };

  const slipRef = useRef(null);
  const lastAppliedHashRef = useRef(null);

  // Hash is the single funnel: selections write hash, hashchange applies state.
  const applyResolvedRoute = (resolved, { isHashChange = false } = {}) => {
    if (!resolved) return;

    if (resolved.kind !== "tickets") {
      setTicketFilter({ songId: null, keyword: "" });
    }

    if (resolved.viewMode === "landing") {
      setViewMode("landing");
      if (resolved.shouldRedirectLanding) {
        window.location.hash = appendLang("#/");
      }
      if (isHashChange) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    if (
      resolved.kind === "tickets" ||
      resolved.kind === "ranking" ||
      resolved.kind === "releases"
    ) {
      setViewMode(resolved.viewMode);
      setIsFilterDrawerOpen(false);
      return;
    }

    if (resolved.kind === "archive") {
      setViewMode("archive");
      return;
    }

    setViewMode(resolved.viewMode);
    setIsFilterDrawerOpen(false);
    setQ("");

    if (resolved.kind === "song") {
      setTab("song");
      setSelSong(resolved.selSong);
      if (resolved.songObj) {
        setSelAlbum(getSongAlbum(resolved.songObj));
      }
    } else if (resolved.kind === "show" || resolved.kind === "tour") {
      setTab("show");
      setShowSubMode(resolved.showSubMode);
      setSelUnitId(resolved.selUnitId);
      if (resolved.selShow) setSelShow(resolved.selShow);
      if (resolved.unit) {
        setSelCategory(getUnitTypeLabel(resolved.unit));
        const yr = unitEarliest(resolved.unit).split("-")[0];
        if (yr && yr !== "9999") setSelYear(yr);
      }
      if (resolved.kind === "tour" && resolved.canonicalHash) {
        const targetHash = appendLang(resolved.canonicalHash);
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
      }
    } else if (resolved.kind === "venue") {
      setTab("venue");
      setVenueSubMode("venues");
      setVenueSortMode("map");
      setSelVenue(resolved.selVenue);
      if (resolved.selMapPrefecture !== undefined) {
        setSelMapPrefecture(resolved.selMapPrefecture);
      }
      if (resolved.canonicalHash && typeof window !== "undefined") {
        const canonicalHash = appendLang(resolved.canonicalHash);
        if (window.location.hash !== canonicalHash) {
          window.history.replaceState(null, "", canonicalHash);
        }
      }
    } else if (resolved.kind === "map") {
      setTab("venue");
      setIsDesktopNavOpen(true);
      setSelMapCity(null);
      setVenueSubMode(resolved.venueSubMode);
      if (resolved.venueSortMode) setVenueSortMode(resolved.venueSortMode);
      setSelMapPrefecture(resolved.selMapPrefecture ?? null);
      if (
        resolved.openMobileDrawer &&
        typeof window !== "undefined" &&
        window.innerWidth < 640
      ) {
        setIsFilterDrawerOpen(true);
      }
      if (
        resolved.canonicalHash &&
        typeof window !== "undefined" &&
        window.history?.replaceState
      ) {
        const canonicalHash = appendLang(resolved.canonicalHash);
        if (window.location.hash !== canonicalHash) {
          window.history.replaceState(null, "", canonicalHash);
        }
      }
    }
  };

  useEffect(() => {
    const onHash = () => {
      if (lastAppliedHashRef.current === window.location.hash) {
        lastAppliedHashRef.current = null;
        return;
      }
      const resolved = resolveRoute(
        window.location.hash,
        window.location.pathname,
        routeIndexes
      );
      applyResolvedRoute(resolved, { isHashChange: true });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [unitData, unitIdByShowId, allUsedSongs, allVenues]);

  // Close filter drawer on Escape
  useEffect(() => {
    if (!isFilterDrawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleCancelDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFilterDrawerOpen]);

  const go = (hash) => {
    setViewMode("archive");
    const targetHash = appendLang(hash);
    lastAppliedHashRef.current = targetHash;
    applyResolvedRoute(resolveRoute(targetHash, "", routeIndexes));
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  const handleSelectShow = (showId) => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setShowSubMode("show");
    go(routeHash.show(showId));
    if (typeof window !== "undefined" && isDesktopNavOpen) {
      setTimeout(() => {
        slipRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  const handleSelectSong = (songId) => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    go(routeHash.song(songId));
  };

  const handleSelectVenue = (venueName) => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setVenueSubMode("venues");
    go(routeHash.venue(venueName));
  };

  const handleSelectMap = (prefectureOrNull = null) => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setIsDesktopNavOpen(true);
    setVenueSubMode("venues");
    setVenueSortMode("map");
    setSelMapPrefecture(prefectureOrNull);
    setSelMapCity(null);
    go(routeHash.map(prefectureOrNull));
  };

  const handleSelectMapJourney = () => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setViewMode("journey");
    setVenueSubMode("journey");
    setSelMapPrefecture(null);
    setSelMapCity(null);
    go(routeHash.map("journey"));
  };

  const handleSelectUnit = (uId, explicitShowId = null) => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    const uEntry = unitData.get(uId);
    const u = uEntry?.unit;
    if (u) {
      setSelUnitId(uId);
      const cat = getUnitTypeLabel(u);
      const yr = unitEarliest(u).split("-")[0];
      setSelCategory(cat);
      if (yr && yr !== "9999") setSelYear(yr);
      setTab("show");

      if (explicitShowId) {
        setShowSubMode("show");
        setSelShow(explicitShowId);
        go(routeHash.show(explicitShowId));
      } else if (uEntry?.isTour) {
        setShowSubMode("tour");
        const targetShow = defaultShowId(u);
        setSelShow(targetShow);
        go(routeHash.tour(uId));
      } else {
        setShowSubMode("show");
        const targetShow = defaultShowId(u);
        setSelShow(targetShow);
        go(routeHash.show(targetShow));
      }
    }
  };

  const handleSelectTourMode = () => {
    const currentUnit = unitData.get(selUnitId);
    if (currentUnit?.isTour) {
      setShowSubMode("tour");
      go(routeHash.tour(selUnitId));
    }
  };

  const handleSelectShowMode = () => {
    setShowSubMode("show");
    const targetShow = selShow || defaultShowId(unitData.get(selUnitId)?.unit);
    if (targetShow) {
      go(routeHash.show(targetShow));
    }
  };

  const handleToggleSubMode = (nextMode) => {
    if (nextMode === "tour") {
      handleSelectTourMode();
    } else {
      handleSelectShowMode();
    }
  };

  const handleReturnHome = () => {
    setViewMode("landing");
    setQ("");
    window.location.hash = appendLang("#/");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleSelectTickets = (opts = {}) => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    setTicketFilter({
      songId: opts?.songId || null,
      keyword: opts?.keyword || "",
    });
    go(routeHash.tickets());
  };

  const handleSelectRanking = () => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    go(routeHash.ranking());
  };

  const handleSelectReleases = () => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
    go(routeHash.releases());
  };

  const handleReturnArchive = () => {
    setViewMode("archive");
    setQ("");
    go(routeHash.archive());
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const handleCommitDrawer = () => {
    if (!draftState) {
      setIsFilterDrawerOpen(false);
      return;
    }
    const targetTab = draftState.tab || tab;
    if (targetTab !== tab) {
      setTab(targetTab);
    }
    if (targetTab === "show") {
      setSelCategory(draftState.category);
      setSelYear(draftState.year);
      setSelUnitId(draftState.unitId);
      setUnitPage(draftState.unitPage);
      setShowPage(draftState.showPage);
      const isTour = unitData.get(draftState.unitId)?.isTour;
      if (draftState.showSubMode === "tour" && isTour) {
        setShowSubMode("tour");
        setSelShow(draftState.showId);
        go(routeHash.tour(draftState.unitId));
      } else {
        setShowSubMode("show");
        handleSelectShow(draftState.showId);
      }
    } else if (targetTab === "song") {
      setSongSortMode(draftState.songSortMode);
      setSelAlbum(draftState.album);
      setSongPage(draftState.songPage);
      handleSelectSong(draftState.songId);
    } else if (targetTab === "venue") {
      setVenueSortMode(draftState.venueSortMode);
      setSelRegion(draftState.region);
      setVenuePage(draftState.venuePage);
      handleSelectVenue(draftState.venueName);
    }
    setIsFilterDrawerOpen(false);
    setDraftState(null);
    setTimeout(() => {
      slipRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  const confirmButtonLabel = useMemo(() => {
    if (!draftState) return t("confirm.apply", "確認套用");
    const activeTab = draftState.tab || tab;
    if (activeTab === "show") {
      const uEntry = unitData.get(draftState.unitId);
      const u = uEntry?.unit;
      const isTour = uEntry?.isTour;
      if (draftState.showSubMode === "tour" && isTour) {
        return t("confirm.applyTour", "確認套用：{title}（巡演總覽）", { title: shortUnitTitle(u) });
      }
      const s = (u?.shows || []).find((x) => x.id === draftState.showId);
      if (s) {
        const place = formatShowPlace(s, t);
        return t("confirm.applyShow", "確認套用：{date} {place}", { date: s.date.slice(5), place });
      }
      return t("confirm.applyShowFallback", "確認套用場次");
    }
    if (activeTab === "song") {
      const songCatalog = allSongs?.length ? allSongs : allUsedSongs;
      const s = songCatalog.find((x) => x.id === draftState.songId);
      if (s) {
        return t("confirm.applySong", "確認套用：《{title}》", { title: songTitle[s.id] || s.title || s.id });
      }
      return t("confirm.applySongFallback", "確認套用歌曲");
    }
    if (activeTab === "venue") {
      return draftState.venueName ? t("confirm.applyVenue", "確認套用：{venue}", { venue: draftState.venueName }) : t("confirm.applyVenueFallback", "確認套用場地");
    }
    return t("confirm.apply", "確認套用");
  }, [draftState, tab, unitData, allUsedSongs, t]);

  return {
    initial,
    viewMode,
    setViewMode,
    tab,
    setTab,
    showSubMode,
    setShowSubMode,
    venueSubMode,
    setVenueSubMode,
    selMapPrefecture,
    setSelMapPrefecture,
    selMapCity,
    setSelMapCity,
    selUnitId,
    setSelUnitId,
    selShow,
    setSelShow,
    selSong,
    setSelSong,
    selVenue,
    setSelVenue,
    q,
    setQ,
    isDesktopNavOpen,
    toggleDesktopNav,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    isMobileSearchOpen,
    setIsMobileSearchOpen,
    isCalendarOpen,
    setIsCalendarOpen,
    draftState,
    setDraftState,
    openFilterDrawer,
    handleCancelDrawer,
    handleCommitDrawer,
    confirmButtonLabel,
    slipRef,
    go,
    handleSelectShow,
    handleSelectSong,
    handleSelectVenue,
    handleSelectMap,
    handleSelectMapJourney,
    handleSelectUnit,
    handleSelectTourMode,
    handleSelectShowMode,
    handleToggleSubMode,
    handleReturnHome,
    ticketFilter,
    handleSelectTickets,
    handleSelectRanking,
    handleSelectReleases,
    handleSelectJourney: handleSelectMapJourney,
    handleReturnArchive,
    appendLang,
  };
}
