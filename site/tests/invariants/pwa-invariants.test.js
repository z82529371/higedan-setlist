import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  registerServiceWorker,
  unregisterServiceWorkers,
  subscribeUpdateAvailable,
  applyServiceWorkerUpdate,
} from "../../src/lib/pwa.js";

const siteRoot = path.resolve(import.meta.dirname, "../..");
const publicDir = path.resolve(siteRoot, "public");
const manifestPath = path.resolve(publicDir, "manifest.webmanifest");
const swPath = path.resolve(publicDir, "sw.js");
const headersPath = path.resolve(publicDir, "_headers");
const indexHtmlPath = path.resolve(siteRoot, "index.html");

describe("20. PWA Offline Support & Web App Manifest Invariants (ADR-0119)", () => {
  describe("Web App Manifest Specification", () => {
    it("guarantees manifest.webmanifest exists and is valid JSON", () => {
      assert.ok(fs.existsSync(manifestPath), "manifest.webmanifest must exist in site/public");
      const content = fs.readFileSync(manifestPath, "utf-8");
      const manifest = JSON.parse(content);
      assert.ok(manifest, "manifest must parse as a valid JSON object");
    });

    it("declares required PWA metadata, colors, and standalone display", () => {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      assert.equal(manifest.name, "Official髭男dism LIVE ARCHIVE");
      assert.equal(manifest.short_name, "髭男 ARCHIVE");
      assert.equal(manifest.display, "standalone");
      assert.equal(manifest.start_url, "/");
      assert.equal(manifest.scope, "/");
      assert.equal(manifest.theme_color?.toLowerCase(), "#d19f00");
      assert.equal(manifest.background_color?.toLowerCase(), "#f0eee8");
    });

    it("declares standard and maskable icons in 192x192 and 512x512 resolutions", () => {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      assert.ok(Array.isArray(manifest.icons), "manifest.icons must be an array");

      const icon192 = manifest.icons.find(
        (i) => i.sizes === "192x192" && (!i.purpose || i.purpose.includes("any"))
      );
      const icon512 = manifest.icons.find(
        (i) => i.sizes === "512x512" && (!i.purpose || i.purpose.includes("any"))
      );
      const maskable192 = manifest.icons.find(
        (i) => i.sizes === "192x192" && i.purpose?.includes("maskable")
      );
      const maskable512 = manifest.icons.find(
        (i) => i.sizes === "512x512" && i.purpose?.includes("maskable")
      );

      assert.ok(icon192, "Must declare standard 192x192 icon");
      assert.ok(icon512, "Must declare standard 512x512 icon");
      assert.ok(maskable192, "Must declare maskable 192x192 icon");
      assert.ok(maskable512, "Must declare maskable 512x512 icon");
    });

    it("verifies all manifest icon files exist on disk with matching dimensions", () => {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
      for (const icon of manifest.icons) {
        const iconRel = icon.src.replace(/^\//, "");
        const iconPath = path.resolve(publicDir, iconRel);
        assert.ok(fs.existsSync(iconPath), `Icon file ${icon.src} must exist at ${iconPath}`);
        const stat = fs.statSync(iconPath);
        assert.ok(stat.size > 0, `Icon file ${icon.src} must not be empty`);

        if (icon.type === "image/png" && icon.sizes && icon.sizes.includes("x")) {
          const [wExpected, hExpected] = icon.sizes.split("x").map(Number);
          const buf = fs.readFileSync(iconPath);
          const wActual = buf.readUInt32BE(16);
          const hActual = buf.readUInt32BE(20);
          assert.equal(wActual, wExpected, `Icon ${icon.src} width must match ${wExpected}`);
          assert.equal(hActual, hExpected, `Icon ${icon.src} height must match ${hExpected}`);
        }
      }
    });
  });

  describe("HTML Link & Meta Invariants", () => {
    it("links manifest.webmanifest and sets theme-color, standard and apple standalone meta tags in index.html", () => {
      const html = fs.readFileSync(indexHtmlPath, "utf-8");
      assert.match(
        html,
        /<link\s+[^>]*rel=["']manifest["'][^>]*href=["']\/manifest\.webmanifest["']/,
        "index.html must link to /manifest.webmanifest"
      );
      assert.match(
        html,
        /<meta\s+[^>]*name=["']theme-color["'][^>]*content=["']#d19f00["']/i,
        "index.html must define theme-color as #d19f00"
      );
      assert.match(
        html,
        /<meta\s+[^>]*name=["']mobile-web-app-capable["'][^>]*content=["']yes["']/i,
        "index.html must set mobile-web-app-capable to yes"
      );
      assert.match(
        html,
        /<meta\s+[^>]*name=["']apple-mobile-web-app-capable["'][^>]*content=["']yes["']/i,
        "index.html must set apple-mobile-web-app-capable to yes"
      );
    });

    it("declares Cloudflare Pages _headers for cache control and instant invalidation", () => {
      assert.ok(fs.existsSync(headersPath), "site/public/_headers must exist");
      const headers = fs.readFileSync(headersPath, "utf-8");
      assert.match(
        headers,
        /\/index\.html[\s\S]*?Cache-Control:\s*public,\s*max-age=0,\s*must-revalidate/i,
        "_headers must specify max-age=0, must-revalidate for /index.html"
      );
      assert.match(
        headers,
        /\/sw\.js[\s\S]*?Cache-Control:\s*public,\s*max-age=0,\s*must-revalidate/i,
        "_headers must specify max-age=0, must-revalidate for /sw.js"
      );
      assert.match(
        headers,
        /\/assets\/\*[\s\S]*?Cache-Control:\s*public,\s*max-age=31536000,\s*immutable/i,
        "_headers must specify immutable 1-year cache for /assets/*"
      );
    });
  });

  describe("Service Worker Architecture & SSR Safety", () => {
    it("guarantees sw.js implements Network-First for navigation with timeout and Cache-First for assets (ADR-0134)", () => {
      assert.ok(fs.existsSync(swPath), "sw.js must exist in site/public");
      const swCode = fs.readFileSync(swPath, "utf-8");

      assert.match(swCode, /CACHE_NAME/, "sw.js must declare a CACHE_NAME");
      assert.match(swCode, /addEventListener\(\s*["']install["']/, "sw.js must listen for install");
      assert.match(swCode, /addEventListener\(\s*["']activate["']/, "sw.js must listen for activate");
      assert.match(swCode, /addEventListener\(\s*["']fetch["']/, "sw.js must listen for fetch");
      assert.match(swCode, /addEventListener\(\s*["']message["']/, "sw.js must listen for message (ADR-0137)");
      assert.match(swCode, /SKIP_WAITING/, "sw.js must handle SKIP_WAITING message (ADR-0137)");
      assert.match(swCode, /caches\.match/, "sw.js must use caches.match");
      assert.match(swCode, /caches\.delete/, "sw.js must prune outdated caches on activate");
      assert.match(swCode, /skipWaiting\(\)/, "sw.js must call skipWaiting upon request");
      assert.doesNotMatch(
        swCode,
        /then\(\s*\(\)\s*=>\s*self\.skipWaiting\(\)\s*\)/,
        "sw.js must not unconditionally skipWaiting in install, preserving waiting lifecycle (ADR-0137)"
      );
      assert.match(
        swCode,
        /["']navigate["']/,
        "sw.js must check navigation mode for Network-First strategy"
      );
      assert.match(
        swCode,
        /(?:timeout|setTimeout)/i,
        "sw.js must implement timeout fallback for weak networks in concert venues"
      );
      assert.doesNotMatch(
        swCode,
        /caches\.match\([^)]+\)\s*\|\|/,
        "sw.js must not synchronously evaluate Promise-returning caches.match() with boolean OR"
      );
    });

    it("guarantees subscribeUpdateAvailable and applyServiceWorkerUpdate run safely in SSR", () => {
      assert.doesNotThrow(() => {
        const unsubscribe = subscribeUpdateAvailable(() => {});
        if (typeof unsubscribe === "function") unsubscribe();
      }, "subscribeUpdateAvailable must not throw in SSR");

      assert.doesNotThrow(() => {
        applyServiceWorkerUpdate();
      }, "applyServiceWorkerUpdate must not throw in SSR");
    });

    it("notifies update subscribers when a waiting worker is detected (ADR-0137)", async () => {
      let notified = false;
      const unsubscribe = subscribeUpdateAvailable(() => {
        notified = true;
      });

      const mockWaitingWorker = {
        postMessage: () => {},
      };

      const mockRegistration = {
        scope: "/",
        waiting: mockWaitingWorker,
        update: async () => {},
      };

      const mockNavigator = {
        serviceWorker: {
          controller: {},
          register: () => Promise.resolve(mockRegistration),
        },
      };

      const mockWindow = {
        addEventListener: (event, handler) => {
          if (event === "load") handler();
        },
        document: {
          addEventListener: () => {},
        },
      };

      await registerServiceWorker({ window: mockWindow, navigator: mockNavigator });
      assert.equal(notified, true, "Must notify subscriber when waiting worker exists");
      unsubscribe();
    });

    it("attaches hashchange and passive interval heartbeat update triggers (ADR-0137)", async () => {
      let hashchangeRegistered = false;
      let intervalRegistered = false;

      const mockRegistration = {
        scope: "/",
        update: async () => {},
      };

      const mockNavigator = {
        serviceWorker: {
          register: () => Promise.resolve(mockRegistration),
        },
      };

      const mockWindow = {
        addEventListener: (event, handler) => {
          if (event === "load") handler();
          if (event === "hashchange") hashchangeRegistered = true;
        },
        setInterval: (handler, intervalMs) => {
          if (intervalMs === 3600000) intervalRegistered = true;
          return 123;
        },
        document: {
          addEventListener: () => {},
        },
      };

      await registerServiceWorker({ window: mockWindow, navigator: mockNavigator });
      assert.equal(hashchangeRegistered, true, "Must attach hashchange listener for SPA navigation checks");
      assert.equal(intervalRegistered, true, "Must attach 60-minute passive heartbeat interval for open tabs");
    });

    it("detects waiting worker populated by registration.update() without requiring a page reload", async () => {
      const { subscribeUpdateAvailable } = await import("../../src/lib/pwa.js");
      let notified = false;
      const unsubscribe = subscribeUpdateAvailable(() => {
        notified = true;
      });

      const mockWaiting = { state: "installed", postMessage: () => {} };
      const mockRegistration = {
        scope: "/",
        waiting: null,
        update: async () => {
          mockRegistration.waiting = mockWaiting;
        },
      };

      let focusRegistered = false;
      let onlineRegistered = false;

      const mockNavigator = {
        serviceWorker: {
          controller: {},
          register: () => Promise.resolve(mockRegistration),
        },
      };

      const mockWindow = {
        addEventListener: (event, handler) => {
          if (event === "load") handler();
          if (event === "focus") focusRegistered = true;
          if (event === "online") onlineRegistered = true;
        },
        document: {
          addEventListener: () => {},
        },
      };

      await registerServiceWorker({ window: mockWindow, navigator: mockNavigator });
      await new Promise((r) => setTimeout(r, 0));
      assert.equal(notified, true, "Must notify immediately when registration.update() populates waiting worker");
      assert.equal(focusRegistered, true, "Must attach focus listener for tab/window resume checks");
      assert.equal(onlineRegistered, true, "Must attach online listener for network recovery checks");
      unsubscribe();
    });

    it("applies service worker update by posting SKIP_WAITING and reloading upon controllerchange (ADR-0137)", () => {
      let postedMessage = null;
      let reloaded = false;
      let controllerChangeHandler = null;

      const mockWaitingWorker = {
        postMessage: (msg) => {
          postedMessage = msg;
        },
      };

      const mockRegistration = {
        waiting: mockWaitingWorker,
      };

      const mockNavigator = {
        serviceWorker: {
          addEventListener: (event, handler) => {
            if (event === "controllerchange") {
              controllerChangeHandler = handler;
            }
          },
        },
      };

      const mockWindow = {
        location: {
          reload: () => {
            reloaded = true;
          },
        },
      };

      applyServiceWorkerUpdate({
        window: mockWindow,
        navigator: mockNavigator,
        registration: mockRegistration,
      });

      assert.deepEqual(postedMessage, { type: "SKIP_WAITING" }, "Must post SKIP_WAITING to waiting worker");
      assert.ok(typeof controllerChangeHandler === "function", "Must listen to controllerchange");

      controllerChangeHandler();
      controllerChangeHandler();
      assert.equal(reloaded, true, "Must reload window upon controllerchange");
    });

    it("reloads immediately when waiting worker is already activated or redundant, and falls back after timeout", () => {
      let reloadCount = 0;
      let posted = false;

      // 1. Stale worker already activated -> immediate reload without postMessage
      applyServiceWorkerUpdate({
        window: { location: { reload: () => { reloadCount += 1; } } },
        navigator: { serviceWorker: { addEventListener: () => {} } },
        waitingWorker: { state: "activated", postMessage: () => { posted = true; } },
      });
      assert.equal(posted, false, "Must not post SKIP_WAITING to already-activated worker");
      assert.equal(reloadCount, 1, "Must reload immediately for already-activated worker");

      // 2. Fallback timeout triggers reload if controllerchange never fires
      let scheduledCallback = null;
      let scheduledDelay = null;
      let fallbackReloads = 0;
      applyServiceWorkerUpdate({
        window: {
          location: { reload: () => { fallbackReloads += 1; } },
          setTimeout: (fn, delay) => {
            scheduledCallback = fn;
            scheduledDelay = delay;
            return 42;
          },
          clearTimeout: () => {},
        },
        navigator: { serviceWorker: { addEventListener: () => {} } },
        waitingWorker: { state: "installed", postMessage: () => {} },
      });
      assert.equal(fallbackReloads, 0, "Must wait for controllerchange or timeout before reloading");
      assert.equal(scheduledDelay, 1500, "Fallback timer must be 1500ms");
      scheduledCallback();
      assert.equal(fallbackReloads, 1, "Fallback timer must reload once if controllerchange never fires");
    });

    it("guarantees registerServiceWorker runs safely in Node.js SSR without navigator defined", () => {
      // In Node.js, navigator.serviceWorker is undefined or navigator is undefined
      assert.doesNotThrow(() => {
        registerServiceWorker();
      }, "registerServiceWorker must not throw in SSR / headless Node environment");
    });

    it("registers service worker when client navigator.serviceWorker is available", () => {
      let registeredUrl = null;
      const mockNavigator = {
        serviceWorker: {
          register: (url) => {
            registeredUrl = url;
            return Promise.resolve({ scope: "/" });
          },
        },
      };

      const mockWindow = {
        addEventListener: (event, handler) => {
          if (event === "load") {
            handler();
          }
        },
      };

      // Call registerServiceWorker with mock client environment
      registerServiceWorker({ window: mockWindow, navigator: mockNavigator });
      assert.equal(registeredUrl, "/sw.js", "registerServiceWorker must register /sw.js");
    });

    it("guarantees unregisterServiceWorkers runs safely in Node.js SSR without navigator defined", async () => {
      await assert.doesNotReject(async () => {
        await unregisterServiceWorkers();
      }, "unregisterServiceWorkers must not throw in SSR / headless Node environment");
    });

    it("unregisters active service workers and cleans caches when navigator.serviceWorker is available", async () => {
      let unregistered = false;
      const mockRegistrations = [
        {
          unregister: async () => {
            unregistered = true;
            return true;
          },
        },
      ];
      let cacheDeleted = false;
      const mockCaches = {
        keys: async () => ["higedan-setlist-v1", "other-cache"],
        delete: async (name) => {
          if (name.startsWith("higedan-setlist")) {
            cacheDeleted = true;
          }
          return true;
        },
      };
      const mockNavigator = {
        serviceWorker: {
          getRegistrations: async () => mockRegistrations,
        },
      };
      const mockWindow = {
        caches: mockCaches,
      };

      await unregisterServiceWorkers({ window: mockWindow, navigator: mockNavigator });
      assert.equal(unregistered, true, "unregisterServiceWorkers must unregister all active service workers");
      assert.equal(cacheDeleted, true, "unregisterServiceWorkers must prune dev caches");
    });

    it("verifies built sw.js in dist precaches compiled JS and CSS chunks and injects dynamic CACHE_NAME when dist exists", () => {
      const distSwPath = path.resolve(siteRoot, "dist/sw.js");
      if (fs.existsSync(distSwPath)) {
        const distSw = fs.readFileSync(distSwPath, "utf-8");
        assert.match(distSw, /\/assets\/index-[^"']+\.js/, "dist/sw.js must precache compiled JS bundle");
        assert.match(distSw, /\/assets\/index-[^"']+\.css/, "dist/sw.js must precache compiled CSS bundle");
        assert.match(
          distSw,
          /const CACHE_NAME = "higedan-setlist-[a-zA-Z0-9_-]+";/,
          "dist/sw.js must inject dynamic CACHE_NAME with bundle hash"
        );
        assert.doesNotMatch(
          distSw,
          /\/\* __CACHE_NAME_INJECTION__ \*\//,
          "dist/sw.js must replace the CACHE_NAME injection placeholder"
        );
      }
    });
  });
});
