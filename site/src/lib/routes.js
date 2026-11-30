/**
 * Application URL Hash Routes & State Contracts
 *
 * Hash route scheme (static hosting safe, zero router dependency):
 * - #/song/:songId      -> Single song slip & history statistics
 * - #/show/:showId      -> Specific show setlist slip
 * - #/venue/:venueName  -> Venue analysis slip
 * - #/tour/:unitId      -> Consensus tour summary slip (Ticket 4, ADR-0102)
 *
 * Robust against variations:
 * - /#/..., #/..., #..., /..., trailing slashes, and URI encoding.
 */

export const SUPPORTED_LOCALES = ["zh-TW", "ja", "en", "ko"];
export const DEFAULT_LOCALE = "zh-TW";

export function normalizeLocale(raw) {
  if (!raw || typeof raw !== "string") return null;
  const clean = raw.trim().toLowerCase();
  if (
    clean === "zh" ||
    clean === "zh-tw" ||
    clean === "zh-hant" ||
    clean.startsWith("zh-tw") ||
    clean.startsWith("zh-hk") ||
    clean.startsWith("zh-mo")
  ) {
    return "zh-TW";
  }
  if (clean.startsWith("ja")) return "ja";
  if (clean.startsWith("en")) return "en";
  if (clean.startsWith("ko")) return "ko";
  return null;
}

export function parseRoute(hash) {
  if (!hash) return null;
  const raw = hash ?? "";
  const cleaned = raw.replace(/^(?:\/|#)+/, "/");

  // Separate pathname and query string
  const [pathPart, queryPart] = cleaned.split("?");
  const normalizedPath = (pathPart || "").replace(/\/+$/, "");

  // Parse query params safely
  const params = new URLSearchParams(queryPart || "");
  const langParam = params.get("lang");
  const lang = normalizeLocale(langParam);

  const m = normalizedPath.match(/^\/(song|show|venue|tour|map)\/(.+)$/);
  if (!m) {
    if (normalizedPath === "/archive") {
      const res = { kind: "archive", value: null };
      if (lang) res.lang = lang;
      return res;
    }
    if (normalizedPath === "/archive") {
      const res = { kind: "archive", value: null };
      if (lang) res.lang = lang;
      return res;
    }
    if (normalizedPath === "/tickets") {
      const res = { kind: "tickets", value: null };
      if (lang) res.lang = lang;
      return res;
    }
    if (normalizedPath === "/map") {
      const res = { kind: "map", value: null };
      if (lang) res.lang = lang;
      return res;
    }
    if (normalizedPath === "/ranking") {
      const res = { kind: "ranking", value: null };
      if (lang) res.lang = lang;
      return res;
    }
    if (normalizedPath === "/releases") {
      const res = { kind: "releases", value: null };
      const tab = params.get("tab");
      const id = params.get("id");
      if (tab) res.tab = tab;
      if (id) res.id = id;
      if (lang) res.lang = lang;
      return res;
    }
    return null;
  }

  try {
    const res = { kind: m[1], value: decodeURIComponent(m[2]) };
    if (lang) res.lang = lang;
    return res;
  } catch {
    return null;
  }
}

export function buildRouteHash(kind, value, options = {}) {
  const opts = typeof options === "string" ? { lang: options } : (options || {});
  const base =
    kind === "song"
      ? `#/song/${value}`
      : kind === "show"
      ? `#/show/${value}`
      : kind === "venue"
      ? `#/venue/${encodeURIComponent(value)}`
      : kind === "tour"
      ? `#/tour/${value}`
      : kind === "map"
      ? !value
        ? `#/map`
        : value === "journey"
        ? `#/map/journey`
        : `#/map/${encodeURIComponent(value)}`
      : kind === "tickets"
      ? `#/tickets`
      : kind === "ranking"
      ? `#/ranking`
      : kind === "releases"
      ? `#/releases`
      : kind === "archive"
      ? `#/archive`
      : "#/";

  const queryParams = new URLSearchParams();
  if (kind === "releases") {
    if (opts.tab) queryParams.set("tab", opts.tab);
    if (opts.id) queryParams.set("id", opts.id);
  }

  const lang = opts.lang && opts.lang !== DEFAULT_LOCALE && SUPPORTED_LOCALES.includes(opts.lang)
    ? opts.lang
    : null;
  if (lang) queryParams.set("lang", lang);

  const qs = queryParams.toString();
  return qs ? `${base}?${qs}` : base;
}

export const routeHash = {
  song: (id, opts) => buildRouteHash("song", id, opts),
  show: (id, opts) => buildRouteHash("show", id, opts),
  venue: (name, opts) => buildRouteHash("venue", name, opts),
  tour: (id, opts) => buildRouteHash("tour", id, opts),
  map: (target = null, opts) => buildRouteHash("map", target, opts),
  mapJourney: (opts) => buildRouteHash("map", "journey", opts),
  tickets: (opts) => buildRouteHash("tickets", null, opts),
  ranking: (opts) => buildRouteHash("ranking", null, opts),
  releases: (opts) => buildRouteHash("releases", null, opts),
  archive: (opts) => buildRouteHash("archive", null, opts),
};

/**
 * Formats an <a href> with the clean locale pathname prefix (/en/, /ja/, /ko/)
 * and without redundant ?lang= query params, so right-click "Copy Link" produces
 * share-ready URLs for social crawlers.
 */
export function localeHref(hash, locale) {
  if (!hash) return "#/";
  const [path, query] = String(hash).split("?");
  const params = new URLSearchParams(query || "");
  params.delete("lang");
  const qs = params.toString();
  const cleanHash = qs ? `${path}?${qs}` : path;
  if (locale && locale !== DEFAULT_LOCALE && SUPPORTED_LOCALES.includes(locale)) {
    return `/${locale}/${cleanHash}`;
  }
  return cleanHash;
}
