import { defaultShowId } from "./domain.js";
import { resolveMapTarget } from "./venue-map.js";
import { resolveVenueCanonical } from "./locales/venues.js";
import { parseRoute, routeHash } from "./routes.js";

export function resolveVenueKey(routeValue, allVenues) {
  if (!routeValue || typeof routeValue !== "string") return null;
  const canonical = resolveVenueCanonical(routeValue) || routeValue;
  return allVenues.some((v) => v.name === canonical) ? canonical : null;
}

/**
 * Resolves a raw hash/pathname into a validated route descriptor against the
 * loaded domain indexes. Centralizes entity validation and canonical redirects
 * so callers don't duplicate parseRoute + existence checks.
 */
export function resolveRoute(
  hash,
  pathname,
  { unitData, allUsedSongs = [], allSongs = [], allVenues = [], unitIdByShowId } = {}
) {
  const rawHash = hash || "";
  const r = parseRoute(rawHash) || parseRoute(pathname);
  if (!r) {
    const isLandingEmpty = !rawHash || rawHash === "#" || rawHash === "#/";
    return {
      kind: "landing",
      viewMode: "landing",
      isValid: isLandingEmpty,
      shouldRedirectLanding: !isLandingEmpty,
    };
  }

  if (r.kind === "archive") {
    return { kind: "archive", viewMode: "archive", isValid: true };
  }

  if (rawHash.startsWith("#/tickets") || r.kind === "tickets") {
    return { kind: "tickets", viewMode: "tickets", isValid: true };
  }
  if (r.kind === "ranking") {
    return { kind: "ranking", viewMode: "ranking", isValid: true };
  }
  if (r.kind === "releases") {
    return { kind: "releases", viewMode: "releases", isValid: true };
  }

  if (r.kind === "map") {
    const resolvedMap = resolveMapTarget(r.value);
    if (!resolvedMap) {
      return { kind: "landing", viewMode: "landing", isValid: false, shouldRedirectLanding: true };
    }
    if (resolvedMap.mode === "journey") {
      return {
        kind: "map",
        viewMode: "journey",
        tab: "venue",
        venueSubMode: "journey",
        selMapPrefecture: null,
        openDesktopNav: true,
        isValid: true,
      };
    }
    if (resolvedMap.mode === "prefecture") {
      return {
        kind: "map",
        viewMode: "archive",
        tab: "venue",
        venueSubMode: "venues",
        venueSortMode: "map",
        selMapPrefecture: resolvedMap.target,
        openDesktopNav: true,
        openMobileDrawer: true,
        canonicalHash: r.value !== resolvedMap.target ? routeHash.map(resolvedMap.target) : null,
        isValid: true,
      };
    }
    return {
      kind: "map",
      viewMode: "archive",
      tab: "venue",
      venueSubMode: "venues",
      venueSortMode: "map",
      selMapPrefecture: null,
      openDesktopNav: true,
      openMobileDrawer: true,
      canonicalHash: r.value ? routeHash.map(null) : null,
      isValid: true,
    };
  }

  if (r.kind === "song") {
    const songCatalog = allSongs.length > 0 ? allSongs : allUsedSongs;
    const songObj = songCatalog.find((s) => s.id === r.value);
    if (!songObj) {
      return { kind: "landing", viewMode: "landing", isValid: false, shouldRedirectLanding: true };
    }
    return {
      kind: "song",
      viewMode: "archive",
      tab: "song",
      selSong: r.value,
      songObj,
      isValid: true,
    };
  }

  if (r.kind === "show") {
    if (!unitIdByShowId?.has(r.value)) {
      return { kind: "landing", viewMode: "landing", isValid: false, shouldRedirectLanding: true };
    }
    const selUnitId = unitIdByShowId.get(r.value);
    const unit = unitData?.get(selUnitId)?.unit || null;
    return {
      kind: "show",
      viewMode: "archive",
      tab: "show",
      showSubMode: "show",
      selUnitId,
      selShow: r.value,
      unit,
      isValid: true,
    };
  }

  if (r.kind === "venue") {
    const resolvedVenue = resolveVenueKey(r.value, allVenues);
    if (!resolvedVenue) {
      return { kind: "landing", viewMode: "landing", isValid: false, shouldRedirectLanding: true };
    }
    const venueObj = allVenues.find((v) => v.name === resolvedVenue);
    const pref = venueObj
      ? venueObj.prefecture || (venueObj.country && venueObj.country !== "日本" ? "海外" : null)
      : null;
    return {
      kind: "venue",
      viewMode: "archive",
      tab: "venue",
      venueSubMode: "venues",
      venueSortMode: "map",
      selVenue: resolvedVenue,
      selMapPrefecture: pref,
      canonicalHash: r.value !== resolvedVenue ? routeHash.venue(resolvedVenue) : null,
      isValid: true,
    };
  }

  if (r.kind === "tour") {
    const uEntry = unitData?.get(r.value);
    if (!uEntry) {
      return { kind: "landing", viewMode: "landing", isValid: false, shouldRedirectLanding: true };
    }
    const defShow = defaultShowId(uEntry.unit);
    return {
      kind: "tour",
      viewMode: "archive",
      tab: "show",
      showSubMode: uEntry.isTour ? "tour" : "show",
      selUnitId: r.value,
      selShow: defShow,
      unit: uEntry.unit,
      canonicalHash: !uEntry.isTour && defShow ? routeHash.show(defShow) : routeHash.tour(r.value),
      isValid: true,
    };
  }

  return { kind: "landing", viewMode: "landing", isValid: false, shouldRedirectLanding: true };
}
