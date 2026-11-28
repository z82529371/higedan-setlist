import { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";
import {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  normalizeLocale,
  parseRoute,
} from "./routes.js";
import { dictZhTw } from "./locales/zh-TW.js";
import { dictJa } from "./locales/ja.js";
import { dictEn } from "./locales/en.js";
import { dictKo } from "./locales/ko.js";
import { localizeVenue, getNativeVenue } from "./locales/venues.js";

export { SUPPORTED_LOCALES, DEFAULT_LOCALE, localizeVenue, getNativeVenue };

export const DICTIONARIES = {
  "zh-TW": dictZhTw,
  ja: dictJa,
  en: dictEn,
  ko: dictKo,
};

const I18nContext = createContext(null);

export function resolveLocaleFromPathname(pathname) {
  if (!pathname || typeof pathname !== "string") return null;
  const seg = pathname.split("/").filter(Boolean)[0];
  if (seg && seg !== DEFAULT_LOCALE && SUPPORTED_LOCALES.includes(seg)) {
    return seg;
  }
  return null;
}

export function resolveInitialLocale(env) {
  const win = env ? (env.window ?? null) : (typeof window !== "undefined" ? window : null);
  const storage = env ? (env.localStorage ?? null) : (typeof localStorage !== "undefined" ? localStorage : null);
  const nav = env ? (env.navigator ?? null) : (typeof window !== "undefined" && typeof navigator !== "undefined" ? navigator : null);

  // 1. Explicit URL hash query parameter
  if (win?.location?.hash) {
    const parsed = parseRoute(win.location.hash);
    if (parsed?.lang && SUPPORTED_LOCALES.includes(parsed.lang)) {
      return parsed.lang;
    }
  }

  // 1b. Explicit URL pathname prefix (e.g. /en/, /ja/, /ko/ for localized OG sharing)
  const pathLocale = resolveLocaleFromPathname(win?.location?.pathname);
  if (pathLocale) {
    return pathLocale;
  }

  // 2. Persisted user preference in localStorage
  if (storage) {
    try {
      const saved = storage.getItem("hg_locale");
      if (saved && SUPPORTED_LOCALES.includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
  }

  // 3. Browser language
  if (nav?.language) {
    const detected = normalizeLocale(nav.language);
    if (detected && SUPPORTED_LOCALES.includes(detected)) {
      return detected;
    }
  }

  // 4. Default fallback
  return DEFAULT_LOCALE;
}

export function resolveTranslation(dict, key, fallback, params) {
  if (!key || typeof key !== "string") return fallback ?? "";
  const keys = key.split(".");
  let cur = dict;
  for (const k of keys) {
    if (!cur || typeof cur !== "object") return fallback ?? key;
    cur = cur[k];
  }
  let res = cur !== undefined ? cur : (fallback ?? key);
  const actualParams =
    params && typeof params === "object"
      ? params
      : fallback && typeof fallback === "object"
      ? fallback
      : null;
  if (typeof res === "string" && actualParams) {
    for (const [pk, pv] of Object.entries(actualParams)) {
      res = res.replaceAll(`{${pk}}`, String(pv));
    }
  }
  return res;
}

export function I18nProvider({ children, initialLocale }) {
  const [locale, setLocaleState] = useState(() => initialLocale || resolveInitialLocale());

  const setLocale = useCallback((nextLocale) => {
    if (!SUPPORTED_LOCALES.includes(nextLocale)) return;
    setLocaleState(nextLocale);
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("hg_locale", nextLocale);
      }
    } catch {
      // Ignore storage errors
    }

    // Bidirectional sync with URL pathname prefix (/en/, /ja/, /ko/) without redundant ?lang=
    if (typeof window !== "undefined") {
      const currentHash = window.location.hash || "#/";
      const [path, query] = currentHash.split("?");
      const params = new URLSearchParams(query || "");
      params.delete("lang");
      const qs = params.toString();
      const newHash = qs ? `${path}?${qs}` : path;
      const targetPathname = nextLocale === DEFAULT_LOCALE ? "/" : `/${nextLocale}/`;
      const targetUrl = `${targetPathname}${newHash}`;
      const currentUrl = `${window.location.pathname || "/"}${window.location.hash || ""}`;
      if (currentUrl !== targetUrl) {
        window.history.replaceState(null, "", targetUrl);
      }
    }
  }, []);

  // Listen for external hash changes to synchronize language and keep URL clean
  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncCleanLocaleUrl = () => {
      const currentHash = window.location.hash || "#/";
      const r = parseRoute(currentHash);
      const pathLocale = resolveLocaleFromPathname(window.location.pathname);
      const effectiveLocale =
        (r?.lang && SUPPORTED_LOCALES.includes(r.lang) ? r.lang : null) ||
        pathLocale ||
        locale;

      if (r?.lang && r.lang !== locale && SUPPORTED_LOCALES.includes(r.lang)) {
        setLocaleState(r.lang);
        try {
          localStorage.setItem("hg_locale", r.lang);
        } catch {
          // Ignore storage errors
        }
      }

      if (r?.lang && effectiveLocale !== DEFAULT_LOCALE) {
        const [path, query] = currentHash.split("?");
        const params = new URLSearchParams(query || "");
        params.delete("lang");
        const qs = params.toString();
        const cleanHash = qs ? `${path}?${qs}` : path;
        const targetUrl = `/${effectiveLocale}/${cleanHash}`;
        const currentUrl = `${window.location.pathname || "/"}${currentHash}`;
        if (currentUrl !== targetUrl) {
          window.history.replaceState(null, "", targetUrl);
        }
      }
    };
    syncCleanLocaleUrl();
    window.addEventListener("hashchange", syncCleanLocaleUrl);
    return () => window.removeEventListener("hashchange", syncCleanLocaleUrl);
  }, [locale]);

  const dict = useMemo(() => DICTIONARIES[locale] || DICTIONARIES[DEFAULT_LOCALE], [locale]);

  const t = useCallback(
    (key, fallback, params) => resolveTranslation(dict, key, fallback, params),
    [dict]
  );

  // Synchronize <html> lang attribute (ADR-0112) and browser tab <title> with active locale
  useEffect(() => {
    if (typeof document !== "undefined") {
      if (document.documentElement) {
        document.documentElement.lang = locale;
      }
      const nextTitle = t("meta.pageTitle", "");
      if (nextTitle) {
        document.title = nextTitle;
      }
    }
  }, [locale, t]);

  const localizeVenueFn = useCallback(
    (rawVenue) => localizeVenue(rawVenue, locale),
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      dict,
      localizeVenue: localizeVenueFn,
      getNativeVenue,
      supportedLocales: SUPPORTED_LOCALES,
    }),
    [locale, setLocale, t, dict, localizeVenueFn]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // Graceful fallback for isolated tests / SSR components rendered without provider
    return {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      t: (key, fallback, params) => resolveTranslation(dictZhTw, key, fallback, params),
      dict: dictZhTw,
      localizeVenue: (rawVenue) => localizeVenue(rawVenue, DEFAULT_LOCALE),
      getNativeVenue,
      supportedLocales: SUPPORTED_LOCALES,
    };
  }
  return ctx;
}
