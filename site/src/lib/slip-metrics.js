import { getKindArray, primaryKind, kindTabs } from "./kind.js";

/**
 * Pure domain calculations and formatting for ShowSlip, SongSlip, and VenueSlip.
 * Extracted so pipeline tests can verify slip rules directly without SSR mounting.
 */

export function computeSongLiveRole(appearances = []) {
  if (!appearances || appearances.length === 0) return null;
  let encoreCount = 0;
  let orderSum = 0;
  let orderCount = 0;
  for (const app of appearances) {
    if (app.item?.encore) encoreCount++;
    if (typeof app.item?.order === "number") {
      orderSum += app.item.order;
      orderCount++;
    }
  }
  const encoreRate = Math.round((encoreCount / appearances.length) * 100);
  const avgOrder = orderCount > 0 ? Math.round(orderSum / orderCount) : null;

  let positionKey = "midTransition";
  if (encoreRate >= 50) {
    positionKey = "encoreStaple";
  } else if (avgOrder && avgOrder <= 4) {
    positionKey = "energeticOpener";
  } else if (avgOrder && avgOrder >= 14) {
    positionKey = "climaxFinale";
  }

  return { encoreRate, avgOrder, positionKey };
}

export function computeSongRarityTier(appearances = [], latestShow = null) {
  const total = appearances.length;
  if (total === 0) return null;

  let tierKey = "activeLive";
  let cls = "text-ink bg-paper border-line-soft";
  if (total >= 100) {
    tierKey = "coreStaple";
    cls = "text-request bg-request-wash border-request/40";
  } else if (total >= 40) {
    tierKey = "mainstayTrack";
    cls = "text-ink bg-tape-tint border-ink/30";
  } else if (total <= 3) {
    tierKey = "phantomSpecial";
    cls = "text-unreleased bg-unreleased-wash border-unreleased/40";
  } else if (total <= 12) {
    tierKey = "rareGem";
    cls = "text-solo bg-paper border-line-soft";
  }

  const latestYear = latestShow?.date ? parseInt(latestShow.date.slice(0, 4), 10) : null;
  const isDormant = Boolean(latestYear && latestYear <= 2021 && total > 3);

  return { tierKey, cls, isDormant };
}

export function computeSongSpecialCounts(appearances = []) {
  let solo = 0;
  let request = 0;
  let premiere = 0;
  for (const app of appearances) {
    const kind = app.item?.kind ?? "";
    if (kind.includes("satoshi-solo")) solo++;
    if (kind.includes("request")) request++;
    if (kind.includes("premiere")) premiere++;
  }
  return { solo, request, premiere, total: solo + request + premiere };
}

export function classifyVenueTier({
  venueName = "",
  venueCity = "",
  venuePref = "",
  venueRegion = "",
  venueShows = [],
} = {}) {
  if (!venueName) return null;
  const nameLower = venueName.toLowerCase();

  if (
    venuePref.includes("島根") ||
    venuePref.includes("鳥取") ||
    venueCity.includes("松江") ||
    venueCity.includes("米子") ||
    venueCity.includes("出雲") ||
    nameLower.includes("canova") ||
    nameLower.includes("laughs") ||
    nameLower.includes("pianoman")
  ) {
    return {
      labelKey: "slips.saninSanctuary",
      descKey: "venueExtra.sanctuaryDesc",
      cls: "text-ink bg-tape-tint border-ink/40 font-bold",
    };
  }

  if (
    venueRegion === "海外" ||
    venueCity.includes("台北") ||
    venueCity.includes("首爾") ||
    venueCity.includes("曼谷") ||
    venueCity.includes("新加坡") ||
    nameLower.includes("kspo") ||
    nameLower.includes("kintex") ||
    nameLower.includes("uob")
  ) {
    return {
      labelKey: "slips.overseasTour",
      descKey: "venueExtra.overseasDesc",
      cls: "text-pool bg-pool-wash border-pool/40 font-bold",
    };
  }

  if (
    venueName.includes("巨蛋") ||
    nameLower.includes("dome") ||
    venueName.includes("ドーム")
  ) {
    return {
      labelKey: "venueExtra.domeTier",
      descKey: "venueExtra.domeTierDesc",
      cls: "text-request bg-request-wash border-request/40 font-bold",
    };
  }

  if (
    nameLower.includes("arena") ||
    venueName.includes("アリーナ") ||
    venueName.includes("武道館") ||
    venueName.includes("スーパーアリーナ") ||
    venueName.includes("城ホール") ||
    venueName.includes("代々木第一")
  ) {
    return {
      labelKey: "slips.arenaDome",
      descKey: "venueExtra.arenaDesc",
      cls: "text-request bg-request-wash border-request/40 font-bold",
    };
  }

  const isFestival =
    venueShows.some((s) => s.unitType === "音樂節 / 拼盤") ||
    venueName.includes("公園") ||
    venueName.includes("フェス") ||
    venueName.includes("PARK");
  if (isFestival) {
    return {
      labelKey: "slips.venue.festivalsOutdoor",
      descKey: "venueExtra.festivalDesc",
      cls: "text-solo bg-solo-wash border-solo/40 font-bold",
    };
  }

  const isCampus =
    venueShows.some((s) => s.unitType === "校園演出") ||
    venueName.includes("大学") ||
    venueName.includes("専修") ||
    venueName.includes("講堂");
  if (isCampus) {
    return {
      labelKey: "slips.venue.campusStage",
      descKey: "venueExtra.campusDesc",
      cls: "text-ink bg-paper border-line-soft font-bold",
    };
  }

  return {
    labelKey: "slips.venue.livehouseHall",
    descKey: "venueExtra.hallDesc",
    cls: "text-ink bg-paper border-line-soft font-bold",
  };
}

export function computeVenueTopSongs(venueShows = [], unitData, songTitleMap = {}, limit = 4) {
  if (!unitData || venueShows.length === 0) return [];
  const songCounts = new Map();
  for (const app of venueShows) {
    const ud = unitData.get(app.unitId);
    const items = ud?.full?.get(app.showId) || [];
    const seen = new Set();
    for (const it of items) {
      if (it.songId && !seen.has(it.songId)) {
        seen.add(it.songId);
        songCounts.set(it.songId, (songCounts.get(it.songId) || 0) + 1);
      }
    }
  }
  return Array.from(songCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id, count]) => ({
      id,
      title: songTitleMap[id] || id,
      count,
    }));
}

export function groupSetlistRuns(list = [], songUnreleasedSet) {
  const runs = [];
  for (const p of list) {
    const item = p.item;
    let key = null;
    if (item?.songId) {
      const unrel = Boolean(songUnreleasedSet?.has?.(item.songId));
      const prim = primaryKind(getKindArray(item.kind), unrel);
      if (prim) {
        const tabs = kindTabs(getKindArray(item.kind), unrel);
        key = `${prim}::${tabs.join(",")}`;
      }
    }
    const last = runs[runs.length - 1];
    if (key && last && last.key === key) {
      last.items.push(p);
    } else {
      runs.push({ key, items: [p] });
    }
  }
  return runs;
}

export function formatSetlistCopyText({
  displayTitle,
  dateText,
  venueText,
  timeText,
  main = [],
  enc = [],
  locale = "zh-TW",
  songTitleMap = {},
}) {
  const lines = [];
  lines.push(`Official 髭男 dism - ${displayTitle}`);
  lines.push(
    locale === "en"
      ? `📅 Date: ${dateText}`
      : locale === "ja"
      ? `📅 日程：${dateText}`
      : locale === "ko"
      ? `📅 일시: ${dateText}`
      : `📅 日期：${dateText}`
  );
  lines.push(
    locale === "en"
      ? `📍 Venue: ${venueText}`
      : locale === "ja"
      ? `📍 会場：${venueText}`
      : locale === "ko"
      ? `📍 공연장: ${venueText}`
      : `📍 場地：${venueText}`
  );
  if (timeText) {
    lines.push(
      locale === "en"
        ? `⏰ Time: ${timeText}`
        : locale === "ja"
        ? `⏰ 時間：${timeText}`
        : locale === "ko"
        ? `⏰ 시간: ${timeText}`
        : `⏰ 時間：${timeText}`
    );
  }
  lines.push("");
  lines.push(
    locale === "en"
      ? "【MAIN SET】"
      : locale === "ja"
      ? "【本編】"
      : locale === "ko"
      ? "【본편】"
      : "【本篇】"
  );
  for (const p of main) {
    const it = p.item;
    const title = it.title ?? songTitleMap[it.songId] ?? it.note ?? "";
    const noteStr = it.note && it.songId ? ` (${it.note})` : "";
    lines.push(`${p.cue} ${title}${noteStr}`);
  }
  if (enc.length > 0) {
    lines.push("");
    lines.push(
      locale === "en"
        ? "【ENCORE】"
        : locale === "ja"
        ? "【アンコール】"
        : locale === "ko"
        ? "【앙코르】"
        : "【安可】"
    );
    for (const p of enc) {
      const it = p.item;
      const title = it.title ?? songTitleMap[it.songId] ?? it.note ?? "";
      const noteStr = it.note && it.songId ? ` (${it.note})` : "";
      lines.push(`${p.cue} ${title}${noteStr}`);
    }
  }
  lines.push("");
  lines.push(
    locale === "en"
      ? "#OfficialHigedanDism #Higedan #Setlist #LiveArchive"
      : locale === "ko"
      ? "#Official히게단dism #히게단 #셋리스트"
      : "#Official髭男dism #ヒゲダン #セットリスト"
  );
  return lines.join("\n");
}
