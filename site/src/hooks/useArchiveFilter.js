import { useState, useMemo } from "react";
import {
  ALBUM_ORDER,
  PERFORMANCE_CATEGORIES,
} from "../lib/constants.js";
import {
  allUnits,
  getSongAlbum,
  unitEarliest,
  getUnitTypeLabel,
} from "../lib/domain.js";
import { PAGE_SIZE } from "../components/navigators/PaginationPills.jsx";

export { PERFORMANCE_CATEGORIES };


export function useArchiveFilter({
  unitData,
  _trackShows,
  globalVenueShows,
  allUsedSongs,
  allVenues,
  initialUnitId,
  initialSongId,
  _initialVenueName,
  _currentUnit,
}) {
  const initialUnit = unitData.get(initialUnitId)?.unit;

  const [selCategory, setSelCategory] = useState(() => {
    if (initialUnit) return getUnitTypeLabel(initialUnit);
    return "巡演專場";
  });

  const [selYear, setSelYear] = useState(() => {
    if (initialUnit) {
      const y = unitEarliest(initialUnit).split("-")[0];
      if (y && y !== "9999") return y;
    }
    return "2024";
  });

  const [songSortMode, setSongSortMode] = useState("album"); // "album" | "count"
  const [selAlbum, setSelAlbum] = useState(() => {
    const sObj = allUsedSongs.find((s) => s.id === initialSongId);
    return sObj ? getSongAlbum(sObj) : ALBUM_ORDER[0];
  });

  const [venueSortMode, setVenueSortMode] = useState("map"); // "map" | "count"

  // 10-item pagination states
  const [unitPage, setUnitPage] = useState(0);
  const [showPage, setShowPage] = useState(0);
  const [songPage, setSongPage] = useState(0);
  const [venuePage, setVenuePage] = useState(0);

  const totalAllShows = useMemo(() => {
    return allUnits.reduce((acc, u) => acc + (u.shows?.length || 0), 0);
  }, []);

  // Units indexed by performance category
  const unitsByCategory = useMemo(() => {
    const map = { ALL: allUnits };
    for (const cat of PERFORMANCE_CATEGORIES) {
      map[cat] = [];
    }
    for (const u of allUnits) {
      const t = getUnitTypeLabel(u);
      if (!map[t]) map[t] = [];
      map[t].push(u);
    }
    return map;
  }, [allUnits]);

  // Category counts and statistics
  const categoryStats = useMemo(() => {
    const stats = {
      ALL: {
        units: allUnits.length,
        shows: totalAllShows,
      },
    };
    for (const cat of PERFORMANCE_CATEGORIES) {
      const list = unitsByCategory[cat] || [];
      stats[cat] = {
        units: list.length,
        shows: list.reduce((acc, u) => acc + (u.shows?.length || 0), 0),
      };
    }
    return stats;
  }, [unitsByCategory, allUnits, totalAllShows]);

  // Available years and show counts for current category
  const yearStats = useMemo(() => {
    const map = new Map();
    for (const u of allUnits) {
      if (selCategory === "ALL" || getUnitTypeLabel(u) === selCategory) {
        const y = unitEarliest(u).split("-")[0];
        if (y && y !== "9999") {
          const prev = map.get(y) || { shows: 0, units: 0 };
          prev.shows += u.shows?.length || 0;
          prev.units += 1;
          map.set(y, prev);
        }
      }
    }
    return map;
  }, [selCategory, allUnits]);

  const availableYears = useMemo(() => {
    return Array.from(yearStats.keys()).sort((a, b) => b.localeCompare(a));
  }, [yearStats]);

  const handleCategoryClick = (cat) => {
    setSelCategory(cat);
    const catUnits = cat === "ALL" ? allUnits : (unitsByCategory[cat] || []);
    const catYears = Array.from(
      new Set(
        catUnits
          .map((u) => unitEarliest(u).split("-")[0])
          .filter((y) => y && y !== "9999")
      )
    ).sort((a, b) => b.localeCompare(a));

    if (catYears.length > 0 && !catYears.includes(selYear)) {
      setSelYear(catYears[0]);
    }
    setUnitPage(0);
  };

  const filteredUnits = useMemo(() => {
    const list = selCategory === "ALL" ? allUnits : (unitsByCategory[selCategory] || []);
    return list.filter((u) => {
      const y = unitEarliest(u).split("-")[0];
      return y === selYear;
    });
  }, [unitsByCategory, selCategory, selYear, allUnits]);

  // Memoized sorted venues by show count (High to Low)
  const venuesSortedByCount = useMemo(() => {
    return [...allVenues].sort((a, b) => {
      const cntA = globalVenueShows.get(a.name)?.length || 0;
      const cntB = globalVenueShows.get(b.name)?.length || 0;
      return cntB - cntA;
    });
  }, [allVenues, globalVenueShows]);

  const pagedUnits = useMemo(() => {
    const pageCount = Math.ceil(filteredUnits.length / PAGE_SIZE);
    const safePage = Math.min(unitPage, Math.max(0, pageCount - 1));
    return filteredUnits.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  }, [filteredUnits, unitPage]);

  return {
    selCategory,
    setSelCategory,
    selYear,
    setSelYear,
    songSortMode,
    setSongSortMode,
    selAlbum,
    setSelAlbum,
    venueSortMode,
    setVenueSortMode,
    unitPage,
    setUnitPage,
    showPage,
    setShowPage,
    songPage,
    setSongPage,
    venuePage,
    setVenuePage,
    totalAllShows,
    unitsByCategory,
    categoryStats,
    yearStats,
    availableYears,
    handleCategoryClick,
    filteredUnits,
    venuesSortedByCount,
    pagedUnits,
  };
}
