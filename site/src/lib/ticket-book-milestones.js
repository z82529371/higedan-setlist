import songsData from "../data/songs.json";
import { songUnreleased, shortUnitTitle, getSongAlbum, isUpcomingShow } from "./domain.js";
import { ALBUM_ORDER } from "./constants.js";
import { compareSongsByReleaseOrder } from "./song-release.js";

/**
 * ticket-book-milestones.js — Dynamic Concert Ticket Book Milestones & Repertoire Engine
 *
 * Implements statistical metrics calculation for the concert ticket book (Issue #37, #46, ADR-0114, ADR-0116):
 * 1. 總場次 (totalShows)
 * 2. 跨越巡演數 (totalTours)
 * 3. 踩點場館數 (totalVenues)
 * 4. 足跡城市數 (totalCities)
 * 5. 現場歌曲解鎖覆蓋率 (unlockedSongCount, totalCatalogSongs, coveragePercentage) - 排除未發行曲目
 * 6. 個人現場神曲排行榜 Top 3 (topSongs: rank, songId, title, count)
 * 7. 最初與最近參戰紀錄 (earliestShow, latestShow)
 * 8. 參戰足跡全紀錄 (attendedShowsList)
 * 9. 現場曲庫解鎖成就圖鑑專輯分組 (albumGroups / songChecklist)
 */

const EXCLUDED_CHECKLIST_BUCKETS = new Set(["未發行曲目", "合作單曲"]);

function isVirtualLivestreamPlace(value) {
  return typeof value === "string" && value.startsWith("線上直播");
}

function createAlbumGroup(album, songs) {
  const sortedSongs = [...songs].sort((a, b) => compareSongsByReleaseOrder(a, b, album));
  const totalSongs = sortedSongs.length;
  const unlockedCount = sortedSongs.filter((s) => s.unlocked).length;
  const completionPercentage =
    totalSongs > 0 ? Math.round((unlockedCount / totalSongs) * 1000) / 10 : 0;

  return {
    album,
    songs: sortedSongs,
    totalSongs,
    unlockedCount,
    completionPercentage,
  };
}

export function buildAlbumGroups(releasedCatalog, songPlayCounts = {}) {
  const songsByAlbum = new Map();
  for (const s of releasedCatalog) {
    if (!s || !s.id) continue;
    const album = getSongAlbum(s);
    if (EXCLUDED_CHECKLIST_BUCKETS.has(album)) continue;
    if (!songsByAlbum.has(album)) {
      songsByAlbum.set(album, []);
    }
    const count = songPlayCounts[s.id] || 0;
    songsByAlbum.get(album).push({
      id: s.id,
      title: s.title || s.name || s.id,
      album,
      unlocked: count > 0,
      count,
    });
  }

  const groups = [];
  const processedAlbums = new Set();

  for (const alb of ALBUM_ORDER) {
    if (EXCLUDED_CHECKLIST_BUCKETS.has(alb)) continue;
    if (songsByAlbum.has(alb)) {
      groups.push(createAlbumGroup(alb, songsByAlbum.get(alb)));
      processedAlbums.add(alb);
    }
  }

  for (const [alb, songs] of songsByAlbum.entries()) {
    if (!processedAlbums.has(alb) && !EXCLUDED_CHECKLIST_BUCKETS.has(alb)) {
      groups.push(createAlbumGroup(alb, songs));
    }
  }

  return groups;
}

export function computeTicketBookMilestones({
  attendedShows = [],
  unitData = null,
  showById = null,
  unitIdByShowId = null,
  allUsedSongs = null,
  songsCatalog = null,
} = {}) {
  const totalShows = Array.isArray(attendedShows) ? attendedShows.length : 0;
  const catalog = allUsedSongs || songsCatalog || songsData.songs || [];

  // Build a set of unreleased song IDs to exclude from coverage metrics
  const unreleasedIdSet = new Set(songUnreleased);
  for (const s of catalog) {
    if (s && s.unreleased && s.id) {
      unreleasedIdSet.add(s.id);
    }
  }

  // Released songs catalog (denominator for coverage percentage)
  // Excludes unreleased songs and collaboration singles from coverage metrics and checklist drawer
  const releasedCatalog = catalog.filter((s) => {
    if (!s || !s.id) return false;
    if (unreleasedIdSet.has(s.id) || s.unreleased) return false;
    if (EXCLUDED_CHECKLIST_BUCKETS.has(getSongAlbum(s))) return false;
    return true;
  });
  const totalCatalogSongs = releasedCatalog.length;
  const releasedSongIdSet = new Set(releasedCatalog.map((s) => s.id));

  if (totalShows === 0) {
    const albumGroups = buildAlbumGroups(releasedCatalog, {});
    return {
      totalShows: 0,
      totalTours: 0,
      totalVenues: 0,
      totalCities: 0,
      unlockedSongCount: 0,
      totalCatalogSongs,
      coveragePercentage: 0,
      topSongs: [],
      earliestShow: null,
      latestShow: null,
      attendedShowsList: [],
      enrichedShows: [],
      albumGroups,
      songChecklist: albumGroups,
    };
  }

  const tourIds = new Set();
  const venueNames = new Set();
  const cities = new Set();
  const unlockedSongIds = new Set();
  const songPlayCounts = {};
  const validShows = [];
  const enrichedShows = [];
  let upcomingCount = 0;

  for (const entry of attendedShows) {
    const key = entry?.showKey;
    if (!key) continue;

    const show = showById?.get ? showById.get(key) : showById?.[key];
    const unitId = unitIdByShowId?.get ? unitIdByShowId.get(key) : unitIdByShowId?.[key];
    const unitEntry = unitId && unitData?.get ? unitData.get(unitId) : unitId ? unitData?.[unitId] : null;
    const unit = unitEntry?.unit || null;
    const upcoming = isUpcomingShow(show, undefined, unit);

    if (upcoming) {
      upcomingCount += 1;
    } else {

      // 1. Tour determination: strictly rely on canonical isTour domain flag
      if (unitId && (unitEntry?.isTour || unit?.isTour)) {
        tourIds.add(unitId);
      }

      // 2. Venue determination
      const venueName = show?.venue;
      if (venueName && typeof venueName === "string" && !isVirtualLivestreamPlace(venueName)) {
        venueNames.add(venueName);
      }

      // 3. City determination
      const city = show?.city;
      if (city && typeof city === "string" && !isVirtualLivestreamPlace(city)) {
        cities.add(city);
      }

      // 4. Effective date tracking
      const effectiveDate = show?.date || entry.attendedAt;
      if (effectiveDate && effectiveDate !== "9999-99-99") {
        validShows.push({
          showKey: key,
          date: effectiveDate,
          show,
          unit,
          venue: venueName || "",
          city: city || "",
          title: unit?.title || show?.title || key,
          shortTitle: unit ? shortUnitTitle(unit) : show?.title || key,
        });
      }
    }

    const effectiveDate = show?.date || entry.attendedAt;

    // 5. Track songs from show setlist
    const items =
      unitEntry?.full?.get ? unitEntry.full.get(key) : unitEntry?.full?.[key] || (Array.isArray(show?.setlist) ? show.setlist : null);

    const enrichedDate = effectiveDate || "9999-99-99";
    const yearMatch = enrichedDate.match(/^(\d{4})/);
    enrichedShows.push({
      entry,
      show,
      unit,
      isUpcoming: upcoming,
      setlist: Array.isArray(items) ? items : [],
      date: enrichedDate,
      year: yearMatch ? yearMatch[1] : null,
      title: unit?.title || show?.title || key,
      shortTitle: unit ? shortUnitTitle(unit) : show?.title || key,
      venue: show?.venue?.name || show?.venue || "",
      city: show?.venue?.city || show?.city || "",
      prefecture: show?.venue?.prefecture || show?.prefecture || "",
    });

    if (items && Array.isArray(items)) {
      for (const item of items) {
        if (item && item.songId) {
          songPlayCounts[item.songId] = (songPlayCounts[item.songId] || 0) + 1;
          // Only add to unlocked set if part of released catalog (excludes unreleased and collaboration tracks)
          if (releasedSongIdSet.has(item.songId)) {
            unlockedSongIds.add(item.songId);
          }
        }
      }
    }
  }

  // Calculate coverage
  const unlockedSongCount = unlockedSongIds.size;
  const coveragePercentage =
    totalCatalogSongs > 0
      ? Math.round((unlockedSongCount / totalCatalogSongs) * 1000) / 10
      : 0;

  // Build catalog song title lookup
  const songTitleMap = new Map();
  for (const s of catalog) {
    if (s?.id) {
      songTitleMap.set(s.id, s.title || s.name || s.id);
    }
  }

  // Calculate top songs
  const sortedSongIds = Object.keys(songPlayCounts).sort((a, b) => {
    const diff = songPlayCounts[b] - songPlayCounts[a];
    if (diff !== 0) return diff;
    return a.localeCompare(b);
  });

  const topSongs = sortedSongIds.slice(0, 3).map((songId, index) => ({
    rank: index + 1,
    songId,
    title: songTitleMap.get(songId) || songId,
    count: songPlayCounts[songId],
  }));

  // Sort chronological for earliest/latest
  validShows.sort((a, b) => {
    const c = a.date.localeCompare(b.date);
    if (c !== 0) return c;
    return a.showKey.localeCompare(b.showKey);
  });

  enrichedShows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const earliestShow = validShows.length > 0 ? validShows[0] : null;
  const latestShow = validShows.length > 0 ? validShows[validShows.length - 1] : null;

  const albumGroups = buildAlbumGroups(releasedCatalog, songPlayCounts);

  return {
    totalShows: Math.max(0, totalShows - upcomingCount),
    totalTours: tourIds.size,
    totalVenues: venueNames.size,
    totalCities: cities.size,
    unlockedSongCount,
    totalCatalogSongs,
    coveragePercentage,
    topSongs,
    earliestShow,
    latestShow,
    attendedShowsList: validShows,
    enrichedShows,
    albumGroups,
    songChecklist: albumGroups,
  };
}
