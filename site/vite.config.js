import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

const SITE_ORIGIN = "https://higedan-setlist.higedan-live.workers.dev";

const LOCALE_OG_META = {
  en: {
    htmlLang: "en",
    ogLocale: "en_US",
    url: `${SITE_ORIGIN}/en/`,
    image: `${SITE_ORIGIN}/og-image-en.png`,
    title: "Official HIGE DANdism LIVE ARCHIVE | Setlists & Concert History",
    description:
      "Complete Official HIGE DANdism live archive since 2012: tour setlists, song performance history, venue maps, and personal ticket book.",
    imageAlt: "Official HIGE DANdism LIVE ARCHIVE ticket-style preview",
  },
  ja: {
    htmlLang: "ja",
    ogLocale: "ja_JP",
    url: `${SITE_ORIGIN}/ja/`,
    image: `${SITE_ORIGIN}/og-image-ja.png`,
    title: "Official髭男dism LIVE ARCHIVE｜ライブ公演・セットリストアーカイブ",
    description:
      "2012年から現在までのOfficial髭男dism全ライブ公演記録・ツアー別セットリスト差異・会場マップ・参戦チケットブックを網羅した双方向アーカイブ。",
    imageAlt: "Official髭男dism LIVE ARCHIVE チケット風プレビュー画像",
  },
  ko: {
    htmlLang: "ko",
    ogLocale: "ko_KR",
    url: `${SITE_ORIGIN}/ko/`,
    image: `${SITE_ORIGIN}/og-image-ko.png`,
    title: "Official髭男dism LIVE ARCHIVE | 라이브 공연 기록",
    description:
      "2012년부터 현재까지의 Official髭男dism 전체 라이브 공연 발자취, 투어별 셋리스트, 공연장 지도 및 나만의 티켓북 아카이브.",
    imageAlt: "Official髭男dism LIVE ARCHIVE 티켓 스타일 미리보기",
  },
};

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildJsonLd(meta) {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: meta.title,
      url: meta.url,
      inLanguage: meta.htmlLang,
      description: meta.description,
      about: {
        "@type": "MusicGroup",
        name: "Official髭男dism",
        alternateName: ["Official HIGE DANdism", "ヒゲダン"],
      },
    },
    null,
    2
  ).replace(/</g, "\\u003c");
}

function localizeIndexHtml(html, meta) {
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeAlt = escapeHtmlAttr(meta.imageAlt);
  return html
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${meta.htmlLang}"`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${meta.title}</title>`)
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
      `<link rel="canonical" href="${meta.url}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:url" content="${meta.url}" />`
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:locale" content="${meta.ogLocale}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:image" content="${meta.image}" />`
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/i,
      `<meta property="og:image:alt" content="${safeAlt}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/i,
      `<meta name="twitter:image" content="${meta.image}" />`
    )
    .replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">\n${buildJsonLd(meta)}\n    </script>`
    );
}

function multiLocaleOgPlugin() {
  return {
    name: "multi-locale-og",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url && /^\/(en|ja|ko)(\/|$|\?)/.test(req.url)) {
          req.url = "/";
        }
        next();
      });
    },
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const match = ctx?.originalUrl?.match(/^\/(en|ja|ko)(?:\/|$|\?)/);
        if (match && LOCALE_OG_META[match[1]]) {
          return localizeIndexHtml(html, LOCALE_OG_META[match[1]]);
        }
        return html;
      },
    },
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, "dist");
      const rootIndex = path.join(distDir, "index.html");
      if (!fs.existsSync(rootIndex)) return;
      const baseHtml = fs.readFileSync(rootIndex, "utf-8");
      for (const [loc, meta] of Object.entries(LOCALE_OG_META)) {
        const locDir = path.join(distDir, loc);
        fs.mkdirSync(locDir, { recursive: true });
        fs.writeFileSync(path.join(locDir, "index.html"), localizeIndexHtml(baseHtml, meta), "utf-8");
      }
    },
  };
}

function pwaPrecachePlugin() {
  return {
    name: "pwa-precache",
    apply: "build",
    writeBundle(options, bundle) {
      const assetPaths = Object.keys(bundle)
        .filter(
          (file) =>
            file.startsWith("assets/") &&
            (file.endsWith(".js") || file.endsWith(".css"))
        )
        .map((file) => `/${file}`);

      // Extract entry chunk hash for dynamic cache versioning (ADR-0134)
      const mainJsChunk = Object.keys(bundle).find(
        (file) => file.startsWith("assets/index-") && file.endsWith(".js")
      );
      const hashMatch = mainJsChunk ? mainJsChunk.match(/assets\/index-([a-zA-Z0-9_-]+)\.js/) : null;
      const buildHash = hashMatch ? hashMatch[1] : Date.now().toString(36);

      const swDistPath = path.resolve(options.dir || "dist", "sw.js");
      if (fs.existsSync(swDistPath)) {
        let swContent = fs.readFileSync(swDistPath, "utf-8");
        swContent = swContent.replace(
          "/* __VITE_ASSETS_INJECTION__ */",
          assetPaths.map((p) => `  ${JSON.stringify(p)},`).join("\n")
        );
        swContent = swContent.replace(
          /const CACHE_NAME = ["'][^"']+["'];\s*\/\* __CACHE_NAME_INJECTION__ \*\//,
          `const CACHE_NAME = "higedan-setlist-${buildHash}";`
        );
        fs.writeFileSync(swDistPath, swContent, "utf-8");
      }
    },
  };
}

export default defineConfig({
  server: {
    host: true,
  },
  plugins: [react(), tailwindcss(), multiLocaleOgPlugin(), pwaPrecachePlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom"],
        },
      },
    },
  },
  esbuild: {
    jsx: "automatic",
  },
});
