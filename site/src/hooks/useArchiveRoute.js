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
import { parseRoute, routeHash } from "../lib/routes.js";
import { resolveMapTarget } from "../lib/venue-map.js";
import { useI18n, DEFAULT_LOCALE } from "../lib/i18n.jsx";
import { resolveVenueCanonical } from "../lib/locales/venues.js";

function resolveVenueKey(routeValue, allVenues) {
  if (!routeValue || typeof routeValue !== "string") return null;
  const canonical = resolveVenueCanonical(routeValue) || routeValue;
  return allVenues.some((v) => v.name === canonical) ? canonical : null;
}

export function useArchiveRoute({
  unitData,
  allUsedSongs,
  allVenues,
  unitIdByShowId,
  filterState,
  initialDraftState = null,
}) {
  const { t, locale } = useI18n();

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
      tab: "show",
      showSubMode: allUnits[0]?.templateSetlist ? "tour" : "show",
      venueSubMode: "venues",
      selMapPrefecture: null,
      selUnitId: allUnits[0]?.id ?? null,
      selSong: allUsedSongs[0]?.id ?? null,
      selVenue: allVenues[0]?.name ?? null,
      selShow: defaultShowId(allUnits[0]),
    };
    const r =
      parseRoute(window.location.hash) || parseRoute(window.location.pathname);
    if (!r) return fallback;
    if (r.kind === "tickets") return fallback;
    if (r.kind === "ranking" || r.kind === "releases") return fallback;
    if (r.kind === "map") {
      const resolvedMap = resolveMapTarget(r.value);
      if (!resolvedMap) return fallback;
      if (resolvedMap.mode === "journey") {
        return {
          ...fallback,
          viewMode: "journey",
          tab: "venue",
          venueSubMode: "journey",
          selMapPrefecture: null,
        };
      }
      if (resolvedMap.mode === "prefecture") {
        return {
          ...fallback,
          viewMode: "archive",
          tab: "venue",
          venueSubMode: "venues",
          selMapPrefecture: resolvedMap.target,
        };
      }
      return {
        ...fallback,
        viewMode: "archive",
        tab: "venue",
        venueSubMode: "venues",
        selMapPrefecture: null,
      };
    }
    if (r.kind === "song" && allUsedSongs.some((s) => s.id === r.value))
      return { ...fallback, tab: "song", selSong: r.value };
    if (r.kind === "show" && unitIdByShowId.has(r.value))
      return {
        ...fallback,
        tab: "show",
        showSubMode: "show",
        selUnitId: unitIdByShowId.get(r.value),
        selShow: r.value,
      };
    const vKey = r.kind === "venue" ? resolveVenueKey(r.value, allVenues) : null;
    if (vKey) {
      const venueObj = allVenues.find((v) => v.name === vKey);
      const pref = venueObj ? (venueObj.prefecture || (venueObj.country && venueObj.country !== "日本" ? "海外" : null)) : null;
      return {
        ...fallback,
        tab: "venue",
        venueSubMode: "venues",
        venueSortMode: "map",
        selVenue: vKey,
        selMapPrefecture: pref,
      };
    }
    if (r.kind === "tour") {
      const uEntry = unitData.get(r.value);
      if (uEntry) {
        const defShow = defaultShowId(uEntry.unit);
        if (uEntry.isTour) {
          return {
            ...fallback,
            tab: "show",
            showSubMode: "tour",
            selUnitId: r.value,
            selShow: defShow,
          };
        } else {
          return {
            ...fallback,
            tab: "show",
            showSubMode: "show",
            selUnitId: r.value,
            selShow: defShow,
          };
        }
      }
    }
    return fallback;
  };

  const [initial] = useState(initialSelection);
  const [viewMode, setViewMode] = useState(() => {
    const rawHash = window.location.hash;
    if (rawHash === "#/archive") return "archive";
    const r =
      parseRoute(rawHash) || parseRoute(window.location.pathname);
    if (!r) return "landing";
    if (r.kind === "tickets") return "tickets";
    if (r.kind === "ranking") return "ranking";
    if (r.kind === "releases") return "releases";
    if (r.kind === "map") {
      const target = resolveMapTarget(r.value);
      if (!target) return "landing";
      return target.mode === "journey" ? "journey" : "archive";
    }
    if (r.kind === "song" && allUsedSongs.some((s) => s.id === r.value)) return "archive";
    if (r.kind === "show" && unitIdByShowId.has(r.value)) return "archive";
    if (r.kind === "venue" && resolveVenueKey(r.value, allVenues)) return "archive";
    if (r.kind === "tour") {
      const uEntry = unitData.get(r.value);
      if (uEntry) return "archive";
      return "landing";
    }
    return "landing";
  });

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
    const r =
      typeof window !== "undefined"
        ? parseRoute(window.location?.hash) || parseRoute(window.location?.pathname)
        : null;
    if (r?.kind === "map" && resolveMapTarget(r.value)) return true;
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

  // Hash is the single funnel: selections write hash, hashchange applies state.
  const applyRoute = (r) => {
    if (!r) return;
    if (r.kind === "tickets") {
      setViewMode("tickets");
      setIsFilterDrawerOpen(false);
      return;
    }
    if (r.kind === "ranking") {
      setViewMode("ranking");
      setIsFilterDrawerOpen(false);
      return;
    }
    if (r.kind === "releases") {
      setViewMode("releases");
      setIsFilterDrawerOpen(false);
      return;
    }
    setViewMode("archive");
    setIsFilterDrawerOpen(false);
    if (r.kind === "song" && allUsedSongs.some((s) => s.id === r.value)) {
      setTab("song");
      setSelSong(r.value);
      setQ("");
      const songObj = allUsedSongs.find((s) => s.id === r.value);
      if (songObj) {
        setSelAlbum(getSongAlbum(songObj));
      }
    } else if (r.kind === "show" && unitIdByShowId.has(r.value)) {
      const uId = unitIdByShowId.get(r.value);
      const targetUnit = unitData.get(uId)?.unit;
      setSelUnitId(uId);
      setTab("show");
      setShowSubMode("show");
      setSelShow(r.value);
      setQ("");
      if (targetUnit) {
        const cat = getUnitTypeLabel(targetUnit);
        const yr = unitEarliest(targetUnit).split("-")[0];
        setSelCategory(cat);
        if (yr && yr !== "9999") {
          setSelYear(yr);
        }
      }
    } else if (r.kind === "tour") {
      const uEntry = unitData.get(r.value);
      if (!uEntry) {
        setViewMode("landing");
        window.location.hash = appendLang("#/");
        return;
      }
      setTab("show");
      setSelUnitId(r.value);
      setQ("");
      const targetUnit = uEntry.unit;
      if (targetUnit) {
        const cat = getUnitTypeLabel(targetUnit);
        const yr = unitEarliest(targetUnit).split("-")[0];
        setSelCategory(cat);
        if (yr && yr !== "9999") {
          setSelYear(yr);
        }
      }
      const defShow = defaultShowId(targetUnit);
      if (defShow) {
        setSelShow(defShow);
      }
      if (!uEntry.isTour) {
        setShowSubMode("show");
        const targetHash = appendLang(routeHash.show(defShow));
        if (defShow && window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
      } else {
        setShowSubMode("tour");
        const targetHash = appendLang(routeHash.tour(r.value));
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
      }
    } else if (r.kind === "venue") {
      const resolvedVenue = resolveVenueKey(r.value, allVenues);
      if (resolvedVenue) {
        setTab("venue");
        setVenueSubMode("venues");
        setVenueSortMode("map");
        setSelVenue(resolvedVenue);
        setQ("");
        const venueObj = allVenues.find((v) => v.name === resolvedVenue);
        if (venueObj) {
          const pref = venueObj.prefecture || (venueObj.country && venueObj.country !== "日本" ? "海外" : null);
          setSelMapPrefecture(pref);
        }
        if (r.value !== resolvedVenue && typeof window !== "undefined") {
          const canonicalHash = appendLang(routeHash.venue(resolvedVenue));
          if (window.location.hash !== canonicalHash) {
            window.history.replaceState(null, "", canonicalHash);
          }
        }
      }
    } else if (r.kind === "map") {
      const resolvedMap = resolveMapTarget(r.value);
      if (!resolvedMap) {
        setViewMode("landing");
        window.location.hash = appendLang("#/");
        return;
      }
      setTab("venue");
      setIsDesktopNavOpen(true);
      setQ("");
      setSelMapCity(null);
      if (resolvedMap.mode === "journey") {
        setViewMode("journey");
        setVenueSubMode("journey");
        setSelMapPrefecture(null);
        setIsFilterDrawerOpen(false);
      } else if (resolvedMap.mode === "prefecture") {
        setViewMode("archive");
        setVenueSubMode("venues");
        setVenueSortMode("map");
        setSelMapPrefecture(resolvedMap.target);
        if (typeof window !== "undefined" && window.innerWidth < 640) {
          setIsFilterDrawerOpen(true);
        }
        if (r.value !== resolvedMap.target && typeof window !== "undefined" && window.history?.replaceState) {
          const canonicalHash = appendLang(routeHash.map(resolvedMap.target));
          if (window.location.hash !== canonicalHash) {
            window.history.replaceState(null, "", canonicalHash);
          }
        }
      } else {
        setViewMode("archive");
        setVenueSubMode("venues");
        setVenueSortMode("map");
        setSelMapPrefecture(null);
        if (typeof window !== "undefined" && window.innerWidth < 640) {
          setIsFilterDrawerOpen(true);
        }
        if (r.value && typeof window !== "undefined" && window.history?.replaceState) {
          const canonicalHash = appendLang(routeHash.map(null));
          if (window.location.hash !== canonicalHash) {
            window.history.replaceState(null, "", canonicalHash);
          }
        }
      }
    }
  };

  useEffect(() => {
    const onHash = () => {
      const rawHash = window.location.hash;
      const r =
        parseRoute(rawHash) ||
        parseRoute(window.location.pathname);
      if (!r && (!rawHash || rawHash === "#" || rawHash === "#/")) {
        setViewMode("landing");
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      if (rawHash === "#/archive") {
        setViewMode("archive");
        return;
      }
      if (rawHash.startsWith("#/tickets") || r?.kind === "tickets") {
        setViewMode("tickets");
        setIsFilterDrawerOpen(false);
        return;
      }
      if (r) {
        if (r.kind === "tour" && !unitData.get(r.value)) {
          setViewMode("landing");
          window.location.hash = appendLang("#/");
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        if (r.kind === "show" && !unitIdByShowId.has(r.value)) {
          setViewMode("landing");
          window.location.hash = appendLang("#/");
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        if (r.kind === "song" && !allUsedSongs.some((s) => s.id === r.value)) {
          setViewMode("landing");
          window.location.hash = appendLang("#/");
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        if (r.kind === "venue" && !resolveVenueKey(r.value, allVenues)) {
          setViewMode("landing");
          window.location.hash = appendLang("#/");
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        if (r.kind === "map" && !resolveMapTarget(r.value)) {
          setViewMode("landing");
          window.location.hash = appendLang("#/");
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        setViewMode("archive");
        applyRoute(r);
      } else {
        setViewMode("landing");
        window.location.hash = appendLang("#/");
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [unitData, unitIdByShowId, allUsedSongs, allVenues]);

  useEffect(() => {
    const rawHash = window.location.hash;
    const r = parseRoute(rawHash);
    if (r && r.kind === "tour") {
      const uEntry = unitData.get(r.value);
      if (uEntry && !uEntry.isTour) {
        const defShow = defaultShowId(uEntry.unit);
        const targetHash = appendLang(routeHash.show(defShow));
        if (defShow && window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
      }
    }
  }, [unitData]);

  // Close drawer or mobile search modal on Escape
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isMobileSearchOpen) {
          setIsMobileSearchOpen(false);
          setQ("");
        } else if (isFilterDrawerOpen) {
          handleCancelDrawer();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFilterDrawerOpen, isMobileSearchOpen]);

  // Mobile Spotlight Modal: visualViewport height & position tracking (virtual keyboard avoidance)
  const [visualViewportStyle, setVisualViewportStyle] = useState({
    height: "100dvh",
    top: 0,
  });

  useEffect(() => {
    if (!isMobileSearchOpen) return;

    const updateViewport = () => {
      if (window.visualViewport) {
        setVisualViewportStyle({
          height: `${window.visualViewport.height}px`,
          top: `${window.visualViewport.offsetTop}px`,
        });
      } else {
        setVisualViewportStyle({
          height: `${window.innerHeight}px`,
          top: 0,
        });
      }
    };

    updateViewport();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", updateViewport);
      window.visualViewport.addEventListener("scroll", updateViewport);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.visualViewport.removeEventListener("resize", updateViewport);
        window.visualViewport.removeEventListener("scroll", updateViewport);
      };
    } else {
      window.addEventListener("resize", updateViewport);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener("resize", updateViewport);
      };
    }
  }, [isMobileSearchOpen]);

  const go = (hash) => {
    setViewMode("archive");
    const targetHash = appendLang(hash);
    applyRoute(parseRoute(targetHash));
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

  const handleSelectTickets = () => {
    setQ("");
    setIsFilterDrawerOpen(false);
    setIsMobileSearchOpen(false);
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
      const s = allUsedSongs.find((x) => x.id === draftState.songId);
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
    handleSelectTickets,
    handleSelectRanking,
    handleSelectReleases,
    handleSelectJourney: handleSelectMapJourney,
    handleReturnArchive,
    appendLang,
    visualViewportStyle,
  };
}
